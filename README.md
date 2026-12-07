# JobTrack AI – Smart Job Application Tracker

An AI-powered career management platform built with **React**, **Tailwind CSS**, **Recharts**, **Python FastAPI**, and **PostgreSQL / Supabase** (with automatic local SQLite fallback for instant local development).

---

## Features & Modules

- **A. User Authentication & Profile** — JWT authentication (register, login, demo mode), profile editor, skills tag manager, and education history.
- **B. Smart Dashboard** — Real-time KPIs (total applications, applied, shortlisted/active, rejected, upcoming interviews), weekly activity area chart, pipeline donut chart, and upcoming reminders.
- **C. Job Application Management** — Full CRUD with search, status filtering, quick status updates, salary, work mode, follow-up/interview/deadline dates, and personal notes.
- **D. AI Resume Analyzer** — Upload PDF resumes (`pypdf` text extraction), ATS compatibility score (0–100), detected vs. missing skills, improvement suggestions, and saved analysis history.
- **E. AI Job Recommendations** — Ranked job matches based on profile skills and latest analyzed resume, skill gap detection, 1-click "Save to Applications", and custom job description matcher.
- **F. AI Interview Preparation** — Generate role- and difficulty-specific technical/behavioral/system design questions, practice answers, and receive AI scoring, feedback, and improved answer examples.
- **G. Smart Reminder System** — Auto-synced reminders from application dates plus custom reminders with completion tracking.
- **H. Career Analytics** — Application success rate, interview conversion rate, conversion funnel bar chart, and 6-week momentum line chart.
- **I. AI Career Assistant** — Context-aware chat supporting Career Q&A, Customized Cover Letter generation (linked to saved applications), Skill Roadmaps, and Career Path advice.

---

## Project Structure

```text
project/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entrypoint & CORS
│   │   ├── config.py            # Environment settings
│   │   ├── database.py          # SQLAlchemy engine (PostgreSQL/Supabase or SQLite)
│   │   ├── models.py            # ORM models
│   │   ├── schemas.py           # Pydantic v2 schemas
│   │   ├── auth.py              # JWT & bcrypt helpers
│   │   ├── routers/             # API routers for all modules
│   │   └── services/
│   │       ├── ai_service.py    # Backend-only LLM API + local NLP fallback
│   │       └── demo_seed.py     # Sample data for Demo Mode only
│   ├── schema.sql               # PostgreSQL / Supabase DDL
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api.js               # Typed fetch client with JWT injection
    │   ├── context/AuthContext.jsx
    │   ├── components/          # Sidebar, Toast
    │   └── pages/               # All 9 interactive views + AuthPage
    ├── package.json
    └── vite.config.js
```

---

## Local Setup Instructions

### 1. Backend (FastAPI)

```powershell
cd backend
# Create virtual environment and install dependencies (using uv or python -m venv)
uv venv --python 3.12 .venv
uv pip install -r requirements.txt

# Configure environment variables
copy .env.example .env
# Edit .env to add GEMINI_API_KEY or OPENAI_API_KEY (optional) and/or PostgreSQL DATABASE_URL

# Start the FastAPI server
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000` and interactive Swagger docs at `http://localhost:8000/docs`.

### 2. Frontend (React + Vite + Tailwind CSS)

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://127.0.0.1:8000`.

---

## Database Setup (PostgreSQL / Supabase)

1. Create a Supabase project (or PostgreSQL database).
2. Run the SQL in `backend/schema.sql` in the Supabase SQL Editor.
3. Set `DATABASE_URL` in `backend/.env`:
   ```env
   DATABASE_URL=postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres
   ```
4. If `DATABASE_URL` is omitted, the backend automatically uses local `sqlite:///./jobtrack.db` for zero-config development.

---

## AI / LLM Configuration

API keys are stored **strictly on the backend** (`backend/.env`) and never exposed to the frontend:

```env
LLM_PROVIDER=gemini          # gemini | openai | openrouter
GEMINI_API_KEY=your_key_here
LLM_MODEL=gemini-2.5-flash
```

If no external LLM key is set, the backend transparently runs in `local_nlp` mode using deterministic keyword extraction, ATS rubric scoring, and STAR-method evaluation on your actual uploaded PDF text and job descriptions.

---

## Deployment Instructions

### Backend (Render / Railway / Fly.io)
1. Deploy the `backend/` directory as a Python web service.
2. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Set environment variables: `DATABASE_URL`, `SECRET_KEY`, `FRONTEND_URL` (your deployed frontend URL), `LLM_PROVIDER`, and your `GEMINI_API_KEY` or `OPENAI_API_KEY`.

### Frontend (Vercel / Netlify)
1. Deploy the `frontend/` directory.
2. Build command: `npm run build` | Output directory: `dist`
3. Set environment variable: `VITE_API_URL=https://your-backend-domain.com/api`
