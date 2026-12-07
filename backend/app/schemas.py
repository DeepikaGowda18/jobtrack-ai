from datetime import date, datetime
from typing import Any, List, Optional
from pydantic import BaseModel, EmailStr, Field


# --- Auth & Profile ---
class EducationItem(BaseModel):
    institution: str
    degree: str
    field: str = ""
    start_year: str = ""
    end_year: str = ""
    gpa: str = ""


class UserRegister(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=2, max_length=100)
    password: str = Field(..., min_length=6, max_length=128)
    target_role: str = ""


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    headline: Optional[str] = None
    target_role: Optional[str] = None
    location: Optional[str] = None
    bio: Optional[str] = None
    skills: Optional[List[str]] = None
    education: Optional[List[EducationItem]] = None
    experience_years: Optional[int] = None


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    headline: str = ""
    target_role: str = ""
    location: str = ""
    bio: str = ""
    skills: List[str] = []
    education: List[Any] = []
    experience_years: int = 0
    is_demo: bool = False
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# --- Applications ---
class ApplicationCreate(BaseModel):
    company_name: str = Field(..., min_length=1, max_length=255)
    job_role: str = Field(..., min_length=1, max_length=255)
    application_date: date = Field(default_factory=date.today)
    job_description: str = ""
    salary_details: str = ""
    location: str = ""
    work_mode: str = "Remote"
    job_url: str = ""
    status: str = "Applied"
    notes: str = ""
    follow_up_date: Optional[date] = None
    interview_date: Optional[datetime] = None
    deadline_date: Optional[date] = None
    match_score: Optional[int] = None


class ApplicationUpdate(BaseModel):
    company_name: Optional[str] = None
    job_role: Optional[str] = None
    application_date: Optional[date] = None
    job_description: Optional[str] = None
    salary_details: Optional[str] = None
    location: Optional[str] = None
    work_mode: Optional[str] = None
    job_url: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None
    follow_up_date: Optional[date] = None
    interview_date: Optional[datetime] = None
    deadline_date: Optional[date] = None
    match_score: Optional[int] = None


class ApplicationResponse(BaseModel):
    id: int
    user_id: int
    company_name: str
    job_role: str
    application_date: date
    job_description: str
    salary_details: str
    location: str
    work_mode: str
    job_url: str
    status: str
    notes: str
    follow_up_date: Optional[date] = None
    interview_date: Optional[datetime] = None
    deadline_date: Optional[date] = None
    match_score: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# --- Resume Analyzer ---
class ResumeAnalysisResponse(BaseModel):
    id: int
    filename: str
    target_role: str
    ats_score: int
    matched_skills: List[str]
    missing_skills: List[str]
    suggestions: List[str]
    summary: str
    ai_mode: str
    created_at: datetime

    model_config = {"from_attributes": True}


# --- Job Recommendations ---
class CustomJobMatchRequest(BaseModel):
    job_title: str
    company_name: str = ""
    job_description: str


# --- Interview Prep ---
class InterviewGenerateRequest(BaseModel):
    job_role: str
    company_name: str = ""
    difficulty: str = "Intermediate"
    question_count: int = 5


class InterviewEvaluateRequest(BaseModel):
    session_id: int
    question_id: str
    user_answer: str


class InterviewSessionResponse(BaseModel):
    id: int
    job_role: str
    company_name: str
    difficulty: str
    questions: List[Any]
    created_at: datetime

    model_config = {"from_attributes": True}


# --- Reminders ---
class ReminderCreate(BaseModel):
    application_id: Optional[int] = None
    title: str = Field(..., min_length=1, max_length=255)
    reminder_type: str = "follow_up"
    due_date: datetime
    notes: str = ""


class ReminderUpdate(BaseModel):
    title: Optional[str] = None
    reminder_type: Optional[str] = None
    due_date: Optional[datetime] = None
    is_completed: Optional[bool] = None
    notes: Optional[str] = None


class ReminderResponse(BaseModel):
    id: int
    user_id: int
    application_id: Optional[int] = None
    title: str
    reminder_type: str
    due_date: datetime
    is_completed: bool
    notes: str
    created_at: datetime

    model_config = {"from_attributes": True}


# --- AI Career Assistant ---
class AssistantChatRequest(BaseModel):
    message: str = Field(..., min_length=1)
    context_type: str = "career_qa"  # career_qa | cover_letter | skill_roadmap | career_path
    application_id: Optional[int] = None


class ChatMessageResponse(BaseModel):
    id: int
    role: str
    content: str
    context_type: str
    created_at: datetime

    model_config = {"from_attributes": True}
