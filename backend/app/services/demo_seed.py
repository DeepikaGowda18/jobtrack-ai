from datetime import date, datetime, timedelta
from sqlalchemy.orm import Session
from app.auth import hash_password
from app.models import Application, ChatMessage, InterviewSession, Reminder, ResumeAnalysis, User


def ensure_demo_user(db: Session) -> User:
    demo_email = "demo@jobtrack.ai"
    existing = db.query(User).filter(User.email == demo_email).first()
    if existing:
        return existing

    user = User(
        email=demo_email,
        full_name="Alex Rivera",
        hashed_password=hash_password("DemoPass123!"),
        headline="Full Stack & AI Engineer | React, FastAPI, PostgreSQL",
        target_role="Full Stack AI Engineer",
        location="San Francisco, CA (Remote)",
        bio="Computer Science graduate passionate about building responsive web apps and AI-powered developer tools.",
        skills=["React", "TypeScript", "Python", "FastAPI", "PostgreSQL", "Tailwind CSS", "Docker", "REST API", "Git"],
        education=[
            {
                "institution": "State University of Technology",
                "degree": "B.S. in Computer Science",
                "field": "Software Engineering & AI",
                "start_year": "2021",
                "end_year": "2025",
                "gpa": "3.85",
            }
        ],
        experience_years=2,
        is_demo=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    today = date.today()
    now = datetime.utcnow()

    sample_apps = [
        Application(
            user_id=user.id,
            company_name="Vercel",
            job_role="Full Stack Software Engineer",
            application_date=today - timedelta(days=12),
            job_description="Build high-performance Next.js and React developer dashboards, TypeScript SDKs, and edge APIs.",
            salary_details="$145,000 - $175,000",
            location="San Francisco, CA",
            work_mode="Remote",
            job_url="https://vercel.com/careers",
            status="Interviewing",
            notes="Completed recruiter screen. Technical system design round scheduled.",
            follow_up_date=today + timedelta(days=2),
            interview_date=now + timedelta(days=3, hours=4),
            match_score=88,
        ),
        Application(
            user_id=user.id,
            company_name="Stripe",
            job_role="Backend Engineer, Payments",
            application_date=today - timedelta(days=9),
            job_description="Design resilient REST APIs, PostgreSQL data pipelines, and distributed payment workflows.",
            salary_details="$155,000 - $185,000",
            location="Seattle, WA",
            work_mode="Hybrid",
            job_url="https://stripe.com/jobs",
            status="Shortlisted",
            notes="Strong match on Python and SQL fundamentals.",
            follow_up_date=today + timedelta(days=1),
            match_score=82,
        ),
        Application(
            user_id=user.id,
            company_name="Linear",
            job_role="Product Engineer",
            application_date=today - timedelta(days=6),
            job_description="Craft ultra-fast React and TypeScript interfaces with real-time sync and polished UX.",
            salary_details="$150,000 - $180,000",
            location="Remote",
            work_mode="Remote",
            status="Applied",
            notes="Sent tailored cover letter highlighting UI performance optimizations.",
            follow_up_date=today + timedelta(days=4),
            deadline_date=today + timedelta(days=10),
            match_score=91,
        ),
        Application(
            user_id=user.id,
            company_name="Anthropic",
            job_role="AI Solutions Engineer",
            application_date=today - timedelta(days=4),
            job_description="Help enterprise teams integrate LLM APIs, RAG pipelines, Python FastAPI services, and evaluations.",
            salary_details="$165,000 - $200,000",
            location="San Francisco, CA",
            work_mode="Hybrid",
            status="Applied",
            notes="Highlighted LLM evaluation and FastAPI project.",
            deadline_date=today + timedelta(days=7),
            match_score=79,
        ),
        Application(
            user_id=user.id,
            company_name="Datadog",
            job_role="Frontend Software Engineer",
            application_date=today - timedelta(days=18),
            job_description="Build real-time observability charts and interactive dashboards in React and TypeScript.",
            salary_details="$135,000 - $160,000",
            location="New York, NY",
            work_mode="Hybrid",
            status="Rejected",
            notes="Feedback: looking for more experience with large-scale canvas rendering.",
            match_score=76,
        ),
        Application(
            user_id=user.id,
            company_name="Supabase",
            job_role="Developer Experience Engineer",
            application_date=today - timedelta(days=22),
            job_description="Improve PostgreSQL developer tooling, TypeScript client libraries, and AI starter templates.",
            salary_details="$140,000 - $165,000",
            location="Remote",
            work_mode="Remote",
            status="Offer",
            notes="Received verbal offer! Reviewing equity and benefits package.",
            match_score=93,
        ),
    ]
    db.add_all(sample_apps)
    db.commit()
    for a in sample_apps:
        db.refresh(a)

    reminders = [
        Reminder(
            user_id=user.id,
            application_id=sample_apps[0].id,
            title="Vercel Technical System Design Interview",
            reminder_type="interview",
            due_date=now + timedelta(days=3, hours=4),
            notes="Review React rendering optimization & edge caching patterns.",
        ),
        Reminder(
            user_id=user.id,
            application_id=sample_apps[1].id,
            title="Follow up with Stripe Recruiter",
            reminder_type="follow_up",
            due_date=now + timedelta(days=1),
            notes="Send availability for technical phone screen.",
        ),
        Reminder(
            user_id=user.id,
            application_id=sample_apps[3].id,
            title="Anthropic Application Portfolio Deadline",
            reminder_type="deadline",
            due_date=now + timedelta(days=7),
            notes="Submit updated GitHub repo link before deadline.",
        ),
    ]
    db.add_all(reminders)

    resume = ResumeAnalysis(
        user_id=user.id,
        filename="Alex_Rivera_Resume_2026.pdf",
        target_role="Full Stack AI Engineer",
        raw_text="Alex Rivera - Full Stack Engineer skilled in React, TypeScript, Python, FastAPI, PostgreSQL, Docker, REST API, Git, Tailwind CSS.",
        ats_score=84,
        matched_skills=["React", "TypeScript", "Python", "FastAPI", "PostgreSQL", "Docker", "REST API", "Git", "Tailwind CSS"],
        missing_skills=["Kubernetes", "LLM", "RAG", "CI/CD"],
        suggestions=[
            "Add measurable latency or throughput metrics to your FastAPI and React project bullets.",
            "Include LLM/RAG integration experience if targeting AI Engineering roles.",
            "Highlight CI/CD pipeline automation using GitHub Actions or Docker.",
        ],
        summary="Strong full-stack engineering profile with 84/100 ATS readiness. Adding cloud orchestration and AI/RAG keywords will boost match rates.",
        ai_mode="local_nlp",
    )
    db.add(resume)

    interview = InterviewSession(
        user_id=user.id,
        job_role="Full Stack Software Engineer",
        company_name="Vercel",
        difficulty="Intermediate",
        questions=[
            {
                "id": "q1",
                "category": "Technical",
                "question": "Walk through a challenging Full Stack system you built end-to-end. What architectural trade-offs did you make?",
                "hint": "Cover requirements, data flow, bottlenecks, and measurable impact.",
                "user_answer": "I built a real-time analytics dashboard using React and FastAPI with PostgreSQL indexing, reducing p95 latency by 45%.",
                "ai_feedback": "Score 78/100. Strong measurable result (45% latency reduction). Expand on caching and failure handling trade-offs.",
                "score": 78,
                "improved_answer": "In my analytics platform, I separated read-heavy aggregations into indexed PostgreSQL materialized views and added Redis caching, cutting p95 latency by 45% for 12k daily users.",
            }
        ],
    )
    db.add(interview)

    chat = ChatMessage(
        user_id=user.id,
        role="assistant",
        content="Welcome to **JobTrack AI**! I'm your career assistant. Ask me to generate a tailored cover letter, suggest skills to learn, or plan your interview strategy.",
        context_type="career_qa",
    )
    db.add(chat)
    db.commit()
    return user
