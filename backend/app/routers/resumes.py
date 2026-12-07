import io
from typing import List
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from pypdf import PdfReader
from sqlalchemy.orm import Session
from app.auth import get_current_user
from app.database import get_db
from app.models import ResumeAnalysis, User
from app.schemas import ResumeAnalysisResponse
from app.services.ai_service import analyze_resume

router = APIRouter(prefix="/api/resumes", tags=["AI Resume Analyzer"])


@router.get("", response_model=List[ResumeAnalysisResponse])
def list_resume_analyses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(ResumeAnalysis)
        .filter(ResumeAnalysis.user_id == current_user.id)
        .order_by(ResumeAnalysis.created_at.desc())
        .all()
    )


@router.post("/analyze", response_model=ResumeAnalysisResponse, status_code=status.HTTP_201_CREATED)
async def upload_and_analyze_resume(
    file: UploadFile = File(...),
    target_role: str = Form(""),
    job_description: str = Form(""),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a valid PDF resume file.",
        )

    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="PDF file size must be under 10 MB.",
        )

    try:
        reader = PdfReader(io.BytesIO(content))
        pages_text = [page.extract_text() or "" for page in reader.pages]
        raw_text = "\n".join(pages_text).strip()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to parse PDF text: {exc}",
        )

    if len(raw_text) < 30:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not extract readable text from this PDF. Please upload a text-based PDF (not a scanned image).",
        )

    effective_role = target_role.strip() or current_user.target_role or "Software Engineer"
    result = await analyze_resume(raw_text, effective_role, job_description)

    record = ResumeAnalysis(
        user_id=current_user.id,
        filename=file.filename,
        target_role=effective_role,
        raw_text=raw_text[:15000],
        ats_score=result["ats_score"],
        matched_skills=result["matched_skills"],
        missing_skills=result["missing_skills"],
        suggestions=result["suggestions"],
        summary=result["summary"],
        ai_mode=result["ai_mode"],
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resume_analysis(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    record = (
        db.query(ResumeAnalysis)
        .filter(ResumeAnalysis.id == resume_id, ResumeAnalysis.user_id == current_user.id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="Resume analysis not found.")
    db.delete(record)
    db.commit()
