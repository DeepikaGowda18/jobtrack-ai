from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.auth import get_current_user
from app.database import get_db
from app.models import Application, ChatMessage, ResumeAnalysis, User
from app.schemas import AssistantChatRequest, ChatMessageResponse
from app.services.ai_service import career_assistant_reply

router = APIRouter(prefix="/api/assistant", tags=["AI Career Assistant"])


@router.get("/history", response_model=List[ChatMessageResponse])
def get_chat_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == current_user.id)
        .order_by(ChatMessage.created_at.asc(), ChatMessage.id.asc())
        .all()
    )


@router.post("/chat")
async def send_chat_message(
    payload: AssistantChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user_msg = ChatMessage(
        user_id=current_user.id,
        role="user",
        content=payload.message.strip(),
        context_type=payload.context_type,
    )
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)

    app_context = None
    if payload.application_id:
        app = (
            db.query(Application)
            .filter(
                Application.id == payload.application_id,
                Application.user_id == current_user.id,
            )
            .first()
        )
        if app:
            app_context = {
                "company_name": app.company_name,
                "job_role": app.job_role,
                "job_description": app.job_description,
            }

    latest_resume = (
        db.query(ResumeAnalysis)
        .filter(ResumeAnalysis.user_id == current_user.id)
        .order_by(ResumeAnalysis.created_at.desc())
        .first()
    )

    reply_text, ai_mode = await career_assistant_reply(
        message=payload.message,
        context_type=payload.context_type,
        user_profile={
            "full_name": current_user.full_name,
            "target_role": current_user.target_role,
            "experience_years": current_user.experience_years,
            "skills": current_user.skills or [],
        },
        application_context=app_context,
        resume_summary=latest_resume.summary if latest_resume else "",
    )

    assistant_msg = ChatMessage(
        user_id=current_user.id,
        role="assistant",
        content=reply_text,
        context_type=payload.context_type,
    )
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    return {
        "user_message": ChatMessageResponse.model_validate(user_msg),
        "assistant_message": ChatMessageResponse.model_validate(assistant_msg),
        "ai_mode": ai_mode,
    }


@router.delete("/history", status_code=status.HTTP_204_NO_CONTENT)
def clear_chat_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db.query(ChatMessage).filter(ChatMessage.user_id == current_user.id).delete()
    db.commit()
