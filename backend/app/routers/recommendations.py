from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.auth import get_current_user
from app.database import get_db
from app.models import Application, ResumeAnalysis, User
from app.schemas import CustomJobMatchRequest
from app.services.ai_service import compute_job_match

router = APIRouter(prefix="/api/recommendations", tags=["AI Job Recommendations"])

OPPORTUNITY_CATALOG = [
    {
        "id": "opp-1",
        "company_name": "Stripe",
        "job_role": "Full Stack Engineer, Billing",
        "location": "San Francisco, CA",
        "work_mode": "Hybrid",
        "salary_details": "$155,000 - $185,000",
        "required_skills": ["React", "TypeScript", "Python", "PostgreSQL", "REST API", "Docker"],
        "job_description": "Build merchant billing dashboards in React and TypeScript backed by resilient Python and PostgreSQL APIs.",
    },
    {
        "id": "opp-2",
        "company_name": "Scale AI",
        "job_role": "Applied AI Engineer",
        "location": "San Francisco, CA",
        "work_mode": "Remote",
        "salary_details": "$165,000 - $210,000",
        "required_skills": ["Python", "FastAPI", "LLM", "RAG", "LangChain", "Docker", "PostgreSQL"],
        "job_description": "Architect LLM evaluation pipelines, RAG systems, and FastAPI inference microservices.",
    },
    {
        "id": "opp-3",
        "company_name": "Vercel",
        "job_role": "Frontend Platform Engineer",
        "location": "Remote",
        "work_mode": "Remote",
        "salary_details": "$145,000 - $175,000",
        "required_skills": ["React", "TypeScript", "Next.js", "Tailwind CSS", "Node.js", "Git"],
        "job_description": "Craft high-speed developer experiences, build systems, and interactive analytics in React and Next.js.",
    },
    {
        "id": "opp-4",
        "company_name": "Databricks",
        "job_role": "Data & ML Platform Engineer",
        "location": "Seattle, WA",
        "work_mode": "Hybrid",
        "salary_details": "$160,000 - $195,000",
        "required_skills": ["Python", "SQL", "Spark", "Airflow", "Kubernetes", "Docker", "AWS"],
        "job_description": "Develop distributed data orchestration and ML feature pipelines on Kubernetes and Spark.",
    },
    {
        "id": "opp-5",
        "company_name": "Supabase",
        "job_role": "Backend & Postgres Engineer",
        "location": "Remote",
        "work_mode": "Remote",
        "salary_details": "$140,000 - $170,000",
        "required_skills": ["PostgreSQL", "SQL", "TypeScript", "Python", "Docker", "REST API", "CI/CD"],
        "job_description": "Scale managed PostgreSQL workflows, edge functions, and developer tooling.",
    },
    {
        "id": "opp-6",
        "company_name": "Figma",
        "job_role": "Product Software Engineer",
        "location": "New York, NY",
        "work_mode": "Hybrid",
        "salary_details": "$150,000 - $185,000",
        "required_skills": ["React", "TypeScript", "JavaScript", "CSS", "REST API", "Jest", "Git"],
        "job_description": "Deliver collaborative web interfaces with fluid animations and strong frontend architecture.",
    },
]


def _get_latest_resume_text(db: Session, user_id: int) -> str:
    latest = (
        db.query(ResumeAnalysis)
        .filter(ResumeAnalysis.user_id == user_id)
        .order_by(ResumeAnalysis.created_at.desc())
        .first()
    )
    return latest.raw_text if latest else ""


@router.get("")
def get_job_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume_text = _get_latest_resume_text(db, current_user.id)
    existing_keys = {
        (a.company_name.lower(), a.job_role.lower())
        for a in db.query(Application).filter(Application.user_id == current_user.id).all()
    }

    results = []
    for job in OPPORTUNITY_CATALOG:
        score, matched, missing = compute_job_match(
            user_skills=current_user.skills or [],
            resume_text=resume_text,
            job_title=job["job_role"],
            job_description=job["job_description"],
            required_skills=job["required_skills"],
        )
        results.append(
            {
                **job,
                "match_score": score,
                "matched_skills": matched,
                "skill_gaps": missing,
                "already_saved": (job["company_name"].lower(), job["job_role"].lower()) in existing_keys,
            }
        )

    results.sort(key=lambda x: x["match_score"], reverse=True)
    return {
        "recommendations": results,
        "profile_skills_count": len(current_user.skills or []),
        "has_resume": bool(resume_text),
    }


@router.post("/match")
def match_custom_job(
    payload: CustomJobMatchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume_text = _get_latest_resume_text(db, current_user.id)
    score, matched, missing = compute_job_match(
        user_skills=current_user.skills or [],
        resume_text=resume_text,
        job_title=payload.job_title,
        job_description=payload.job_description,
    )
    return {
        "job_title": payload.job_title,
        "company_name": payload.company_name,
        "match_score": score,
        "matched_skills": matched,
        "skill_gaps": missing,
    }
