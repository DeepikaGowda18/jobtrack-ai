from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified
from app.auth import get_current_user
from app.database import get_db
from app.models import InterviewSession, User
from app.schemas import (
    InterviewEvaluateRequest,
    InterviewGenerateRequest,
    InterviewSessionResponse,
)
from app.services.ai_service import evaluate_interview_answer, generate_interview_questions

router = APIRouter(prefix="/api/interviews", tags=["AI Interview Prep"])


@router.get("", response_model=List[InterviewSessionResponse])
def list_interview_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(InterviewSession)
        .filter(InterviewSession.user_id == current_user.id)
        .order_by(InterviewSession.created_at.desc())
        .all()
    )


@router.post("/generate", response_model=InterviewSessionResponse, status_code=status.HTTP_201_CREATED)
async def create_interview_session(
    payload: InterviewGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    questions, _mode = await generate_interview_questions(
        job_role=payload.job_role,
        company_name=payload.company_name,
        difficulty=payload.difficulty,
        count=max(3, min(8, payload.question_count)),
    )
    session = InterviewSession(
        user_id=current_user.id,
        job_role=payload.job_role.strip(),
        company_name=payload.company_name.strip(),
        difficulty=payload.difficulty,
        questions=questions,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.post("/evaluate")
async def submit_interview_answer(
    payload: InterviewEvaluateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = (
        db.query(InterviewSession)
        .filter(
            InterviewSession.id == payload.session_id,
            InterviewSession.user_id == current_user.id,
        )
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found.")

    questions = list(session.questions or [])
    target_idx = next(
        (i for i, q in enumerate(questions) if q.get("id") == payload.question_id),
        None,
    )
    if target_idx is None:
        raise HTTPException(status_code=404, detail="Question not found in session.")

    target_q = dict(questions[target_idx])
    eval_result, ai_mode = await evaluate_interview_answer(
        job_role=session.job_role,
        question=target_q.get("question", ""),
        category=target_q.get("category", "Technical"),
        user_answer=payload.user_answer,
    )

    target_q["user_answer"] = payload.user_answer
    target_q["score"] = eval_result["score"]
    target_q["ai_feedback"] = eval_result["feedback"]
    target_q["strengths"] = eval_result["strengths"]
    target_q["improvements"] = eval_result["improvements"]
    target_q["improved_answer"] = eval_result["improved_answer"]
    target_q["ai_mode"] = ai_mode

    questions[target_idx] = target_q
    session.questions = questions
    flag_modified(session, "questions")
    db.commit()
    db.refresh(session)

    return {"session": InterviewSessionResponse.model_validate(session), "evaluation": eval_result, "ai_mode": ai_mode}


@router.delete("/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_interview_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = (
        db.query(InterviewSession)
        .filter(
            InterviewSession.id == session_id,
            InterviewSession.user_id == current_user.id,
        )
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found.")
    db.delete(session)
    db.commit()
