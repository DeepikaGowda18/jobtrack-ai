from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import Base, engine
from app.routers import (
    analytics,
    applications,
    assistant,
    auth,
    interviews,
    recommendations,
    reminders,
    resumes,
)
from app.services.ai_service import get_ai_status

# Create tables on startup if they don't exist
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="JobTrack AI – Smart Job Application Tracker API",
    version="1.0.0",
    description="AI-powered career management backend with FastAPI, SQLAlchemy, and LLM integration.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(applications.router)
app.include_router(resumes.router)
app.include_router(recommendations.router)
app.include_router(interviews.router)
app.include_router(reminders.router)
app.include_router(analytics.router)
app.include_router(assistant.router)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "JobTrack AI Backend",
        "ai": get_ai_status(),
    }
