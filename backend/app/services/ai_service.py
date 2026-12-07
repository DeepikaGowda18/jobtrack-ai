import json
import re
from typing import Any, Dict, List, Optional, Tuple
import httpx
from app.config import settings

# Curated skill taxonomy for deterministic NLP extraction & gap analysis
SKILL_TAXONOMY = [
    "Python", "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "FastAPI",
    "Django", "Flask", "SQL", "PostgreSQL", "MongoDB", "Redis", "Docker", "Kubernetes",
    "AWS", "GCP", "Azure", "Git", "CI/CD", "REST API", "GraphQL", "Tailwind CSS",
    "HTML", "CSS", "Java", "C++", "Go", "Rust", "Machine Learning", "Deep Learning",
    "PyTorch", "TensorFlow", "Scikit-learn", "NLP", "LLM", "LangChain", "RAG",
    "Data Analysis", "Pandas", "NumPy", "Tableau", "Power BI", "Spark", "Airflow",
    "Linux", "Terraform", "Microservices", "System Design", "Unit Testing", "Pytest",
    "Jest", "Playwright", "Agile", "Scrum", "Figma", "Product Management",
]

ROLE_CORE_SKILLS: Dict[str, List[str]] = {
    "full stack": ["React", "TypeScript", "Node.js", "Python", "FastAPI", "PostgreSQL", "Docker", "REST API", "Git", "Tailwind CSS"],
    "frontend": ["React", "TypeScript", "JavaScript", "Tailwind CSS", "HTML", "CSS", "Next.js", "Jest", "Git", "Figma"],
    "backend": ["Python", "FastAPI", "PostgreSQL", "SQL", "Docker", "Redis", "REST API", "Microservices", "Pytest", "CI/CD"],
    "ai": ["Python", "Machine Learning", "PyTorch", "LLM", "RAG", "LangChain", "FastAPI", "NLP", "Docker", "SQL"],
    "data": ["Python", "SQL", "Pandas", "NumPy", "Machine Learning", "Scikit-learn", "Tableau", "Spark", "Airflow", "PostgreSQL"],
    "devops": ["Docker", "Kubernetes", "AWS", "Terraform", "CI/CD", "Linux", "Git", "Python", "Microservices"],
}


def has_llm_key() -> bool:
    provider = (settings.LLM_PROVIDER or "").lower()
    if provider == "gemini" and settings.GEMINI_API_KEY.strip():
        return True
    if provider == "openai" and settings.OPENAI_API_KEY.strip():
        return True
    if provider == "openrouter" and settings.OPENROUTER_API_KEY.strip():
        return True
    return bool(
        settings.GEMINI_API_KEY.strip()
        or settings.OPENAI_API_KEY.strip()
        or settings.OPENROUTER_API_KEY.strip()
    )


def get_ai_status() -> Dict[str, Any]:
    active = has_llm_key()
    return {
        "llm_configured": active,
        "provider": settings.LLM_PROVIDER if active else "local_nlp",
        "model": settings.LLM_MODEL if active else "deterministic-nlp-v1",
    }


async def _call_llm(system_prompt: str, user_prompt: str, json_mode: bool = False) -> Optional[str]:
    if not has_llm_key():
        return None

    provider = (settings.LLM_PROVIDER or "gemini").lower()
    timeout = httpx.Timeout(30.0)

    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            if provider == "gemini" and settings.GEMINI_API_KEY.strip():
                model = settings.LLM_MODEL or "gemini-2.5-flash"
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={settings.GEMINI_API_KEY.strip()}"
                payload: Dict[str, Any] = {
                    "systemInstruction": {"parts": [{"text": system_prompt}]},
                    "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
                    "generationConfig": {"temperature": 0.4},
                }
                if json_mode:
                    payload["generationConfig"]["responseMimeType"] = "application/json"
                resp = await client.post(url, json=payload)
                resp.raise_for_status()
                data = resp.json()
                return data["candidates"][0]["content"]["parts"][0]["text"]

            if provider == "openrouter" and settings.OPENROUTER_API_KEY.strip():
                url = "https://openrouter.ai/api/v1/chat/completions"
                headers = {"Authorization": f"Bearer {settings.OPENROUTER_API_KEY.strip()}"}
                payload = {
                    "model": settings.LLM_MODEL or "openai/gpt-4o-mini",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    "temperature": 0.4,
                }
                if json_mode:
                    payload["response_format"] = {"type": "json_object"}
                resp = await client.post(url, headers=headers, json=payload)
                resp.raise_for_status()
                return resp.json()["choices"][0]["message"]["content"]

            if settings.OPENAI_API_KEY.strip():
                url = "https://api.openai.com/v1/chat/completions"
                headers = {"Authorization": f"Bearer {settings.OPENAI_API_KEY.strip()}"}
                payload = {
                    "model": settings.LLM_MODEL or "gpt-4o-mini",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    "temperature": 0.4,
                }
                if json_mode:
                    payload["response_format"] = {"type": "json_object"}
                resp = await client.post(url, headers=headers, json=payload)
                resp.raise_for_status()
                return resp.json()["choices"][0]["message"]["content"]
    except Exception:
        return None

    return None


def _extract_json_block(text: str) -> Optional[Dict[str, Any]]:
    try:
        return json.loads(text)
    except Exception:
        match = re.search(r"\{[\s\S]*\}", text)
        if match:
            try:
                return json.loads(match.group(0))
            except Exception:
                return None
    return None


def extract_skills_from_text(text: str) -> List[str]:
    lowered = f" {text.lower()} "
    found: List[str] = []
    for skill in SKILL_TAXONOMY:
        pattern = r"(?<![a-z0-9])" + re.escape(skill.lower()) + r"(?![a-z0-9])"
        if re.search(pattern, lowered):
            found.append(skill)
    return found


def _infer_expected_skills(target_role: str, job_description: str) -> List[str]:
    if job_description.strip():
        jd_skills = extract_skills_from_text(job_description)
        if jd_skills:
            return jd_skills
    role_lower = (target_role or "").lower()
    for key, skills in ROLE_CORE_SKILLS.items():
        if key in role_lower:
            return skills
    return ROLE_CORE_SKILLS["full stack"]


async def analyze_resume(
    resume_text: str, target_role: str = "", job_description: str = ""
) -> Dict[str, Any]:
    system_prompt = (
        "You are an expert ATS resume reviewer and technical career coach. "
        "Analyze the candidate's resume against the target role and optional job description. "
        "Return strict JSON with keys: ats_score (int 0-100), matched_skills (list of strings), "
        "missing_skills (list of strings), suggestions (list of 4-6 concise actionable strings), "
        "summary (2-3 sentence assessment)."
    )
    user_prompt = (
        f"Target Role: {target_role or 'Software Engineer'}\n"
        f"Job Description:\n{job_description[:2500] or 'N/A'}\n\n"
        f"Resume Text:\n{resume_text[:6000]}"
    )

    llm_raw = await _call_llm(system_prompt, user_prompt, json_mode=True)
    if llm_raw:
        parsed = _extract_json_block(llm_raw)
        if parsed and "ats_score" in parsed:
            return {
                "ats_score": max(0, min(100, int(parsed.get("ats_score", 70)))),
                "matched_skills": list(parsed.get("matched_skills", []))[:20],
                "missing_skills": list(parsed.get("missing_skills", []))[:15],
                "suggestions": list(parsed.get("suggestions", []))[:8],
                "summary": str(parsed.get("summary", "")),
                "ai_mode": "llm_api",
            }

    # Deterministic NLP analysis on actual resume text
    resume_skills = extract_skills_from_text(resume_text)
    expected_skills = _infer_expected_skills(target_role, job_description)

    resume_set = {s.lower() for s in resume_skills}
    matched = [s for s in expected_skills if s.lower() in resume_set]
    # Include extra recognized skills from resume not in expected list
    for s in resume_skills:
        if s not in matched:
            matched.append(s)
    missing = [s for s in expected_skills if s.lower() not in resume_set]

    skill_ratio = len([s for s in expected_skills if s.lower() in resume_set]) / max(1, len(expected_skills))
    has_metrics = bool(re.search(r"\b\d+%|\$\d+|\b\d+\+?\s*(users|requests|ms|x|projects|clients)\b", resume_text.lower()))
    has_sections = sum(
        1
        for sec in ["experience", "education", "skills", "projects"]
        if sec in resume_text.lower()
    )
    word_count = len(resume_text.split())

    score = int(
        round(
            min(
                98,
                max(
                    25,
                    30
                    + skill_ratio * 42
                    + (12 if has_metrics else 0)
                    + (has_sections * 3)
                    + (6 if 250 <= word_count <= 950 else 2),
                ),
            )
        )
    )

    suggestions: List[str] = []
    if missing:
        suggestions.append(
            f"Incorporate high-demand target skills where applicable: {', '.join(missing[:5])}."
        )
    if not has_metrics:
        suggestions.append(
            "Quantify achievements with measurable impact (e.g., latency reduced by 35%, 10k+ active users, or 99.9% uptime)."
        )
    if has_sections < 3:
        suggestions.append(
            "Ensure clear ATS-friendly section headings: Summary, Experience, Projects, Skills, and Education."
        )
    if word_count < 220:
        suggestions.append(
            "Expand bullet points with action verbs, technical architecture details, and concrete outcomes."
        )
    elif word_count > 1000:
        suggestions.append(
            "Tighten verbose descriptions so the resume stays concise and scannable within 1–2 pages."
        )
    suggestions.append(
        "Mirror exact terminology from the target job description in your top skills and recent experience bullets."
    )

    summary = (
        f"Analyzed {word_count} words for {target_role or 'target engineering roles'}. "
        f"Detected {len(resume_skills)} technical skills with {len(missing)} key skill gaps. "
        f"ATS readiness is {score}/100."
    )

    return {
        "ats_score": score,
        "matched_skills": matched[:18],
        "missing_skills": missing[:10],
        "suggestions": suggestions,
        "summary": summary,
        "ai_mode": "local_nlp",
    }


def compute_job_match(
    user_skills: List[str],
    resume_text: str,
    job_title: str,
    job_description: str,
    required_skills: Optional[List[str]] = None,
) -> Tuple[int, List[str], List[str]]:
    combined_profile_skills = set(s.lower() for s in user_skills)
    if resume_text:
        for s in extract_skills_from_text(resume_text):
            combined_profile_skills.add(s.lower())

    req = required_skills or extract_skills_from_text(f"{job_title} {job_description}")
    if not req:
        req = _infer_expected_skills(job_title, job_description)

    matched = [s for s in req if s.lower() in combined_profile_skills]
    missing = [s for s in req if s.lower() not in combined_profile_skills]

    if not req:
        return 65, [], []

    base_pct = int(round((len(matched) / len(req)) * 100))
    # Smooth floor so partial matches feel realistic
    score = max(20, min(98, base_pct))
    return score, matched, missing


async def generate_interview_questions(
    job_role: str, company_name: str, difficulty: str, count: int = 5
) -> Tuple[List[Dict[str, Any]], str]:
    system_prompt = (
        "You are a senior technical interviewer. Generate tailored interview questions. "
        "Return strict JSON: {\"questions\": [{\"id\": \"q1\", \"category\": \"Technical|Behavioral|System Design\", "
        "\"question\": \"...\", \"hint\": \"What a strong answer covers\"}]}"
    )
    user_prompt = (
        f"Role: {job_role}\nCompany: {company_name or 'Top Tech Company'}\n"
        f"Difficulty: {difficulty}\nCount: {count}"
    )
    llm_raw = await _call_llm(system_prompt, user_prompt, json_mode=True)
    if llm_raw:
        parsed = _extract_json_block(llm_raw)
        if parsed and isinstance(parsed.get("questions"), list) and parsed["questions"]:
            questions = []
            for idx, q in enumerate(parsed["questions"][:count], start=1):
                questions.append(
                    {
                        "id": q.get("id") or f"q{idx}",
                        "category": q.get("category", "Technical"),
                        "question": q.get("question", ""),
                        "hint": q.get("hint", ""),
                        "user_answer": "",
                        "ai_feedback": "",
                        "score": None,
                        "improved_answer": "",
                    }
                )
            return questions, "llm_api"

    role_lower = job_role.lower()
    company_label = company_name or "our engineering team"
    bank = [
        {
            "id": "q1",
            "category": "Technical",
            "question": f"Walk through a challenging {job_role} system or feature you built end-to-end. What architectural trade-offs did you make?",
            "hint": "Cover requirements, data flow, bottlenecks, trade-offs, and measurable impact.",
        },
        {
            "id": "q2",
            "category": "Behavioral",
            "question": f"Tell me about a time you disagreed with a technical or product decision while working toward a tight deadline. How did you resolve it?",
            "hint": "Use the STAR method: Situation, Task, Action, and quantifiable Result.",
        },
        {
            "id": "q3",
            "category": "System Design",
            "question": f"How would you design a scalable, fault-tolerant service for {company_label} handling 10x traffic spikes with low latency?",
            "hint": "Discuss caching, database indexing/sharding, async queues, rate limiting, and observability.",
        },
        {
            "id": "q4",
            "category": "Technical",
            "question": (
                "How do you debug a performance regression in production across frontend rendering, API latency, and database queries?"
                if "full" in role_lower or "front" in role_lower or "back" in role_lower
                else f"What metrics, testing strategies, and guardrails do you use to validate quality in a {job_role} workflow?"
            ),
            "hint": "Explain profiling, tracing, query plans, reproduction, and regression tests.",
        },
        {
            "id": "q5",
            "category": "Behavioral",
            "question": f"Why are you excited about the {job_role} role at {company_label}, and what 90-day impact would you aim to deliver?",
            "hint": "Connect your core strengths to the company's product and engineering priorities.",
        },
    ]
    questions = [
        {**item, "user_answer": "", "ai_feedback": "", "score": None, "improved_answer": ""}
        for item in bank[:count]
    ]
    return questions, "local_nlp"


async def evaluate_interview_answer(
    job_role: str, question: str, category: str, user_answer: str
) -> Tuple[Dict[str, Any], str]:
    system_prompt = (
        "You are an expert interview coach. Evaluate the candidate's answer. "
        "Return strict JSON with keys: score (int 0-100), feedback (concise 2-4 sentences), "
        "strengths (list of strings), improvements (list of strings), improved_answer (strong example answer)."
    )
    user_prompt = (
        f"Role: {job_role}\nCategory: {category}\nQuestion: {question}\n"
        f"Candidate Answer: {user_answer}"
    )
    llm_raw = await _call_llm(system_prompt, user_prompt, json_mode=True)
    if llm_raw:
        parsed = _extract_json_block(llm_raw)
        if parsed and "score" in parsed:
            return {
                "score": max(0, min(100, int(parsed.get("score", 72)))),
                "feedback": str(parsed.get("feedback", "")),
                "strengths": list(parsed.get("strengths", [])),
                "improvements": list(parsed.get("improvements", [])),
                "improved_answer": str(parsed.get("improved_answer", "")),
            }, "llm_api"

    words = user_answer.strip().split()
    word_count = len(words)
    lower = user_answer.lower()
    has_metrics = bool(re.search(r"\b\d+%|\b\d+\s*(ms|s|x|users|requests|days|weeks)\b", lower))
    has_structure = any(k in lower for k in ["situation", "because", "therefore", "result", "impact", "first", "finally"])
    tech_terms = extract_skills_from_text(user_answer)

    score = min(
        95,
        max(
            30,
            40
            + min(25, word_count // 4)
            + (12 if has_metrics else 0)
            + (10 if has_structure else 0)
            + min(12, len(tech_terms) * 4),
        ),
    )

    strengths = []
    improvements = []
    if word_count >= 40:
        strengths.append("Provided sufficient context and detail in your explanation.")
    else:
        improvements.append("Expand your response with concrete steps and technical depth (aim for 80–150 words).")

    if has_metrics:
        strengths.append("Included quantifiable outcomes to demonstrate real impact.")
    else:
        improvements.append("Add specific metrics (e.g., latency reduction %, user scale, or time saved).")

    if tech_terms:
        strengths.append(f"Referenced relevant technical concepts: {', '.join(tech_terms[:4])}.")
    else:
        improvements.append(f"Weave in concrete tools, architectures, or trade-offs relevant to {job_role}.")

    if not has_structure:
        improvements.append("Structure your answer using Situation → Action → Result (STAR) for clarity.")

    feedback = (
        f"Score {score}/100. "
        + ("Strong foundation with clear technical grounding. " if score >= 75 else "Good start, but needs sharper structure and measurable impact. ")
        + (" ".join(improvements[:2]))
    )

    improved_answer = (
        f"In my previous project as a {job_role}, I encountered a bottleneck where response times degraded under peak load. "
        "I profiled the critical path, introduced indexed queries and async caching, and added automated regression tests. "
        "As a result, p95 latency dropped by 42% and error rates fell below 0.1%, directly improving user retention."
    )

    return {
        "score": score,
        "feedback": feedback,
        "strengths": strengths,
        "improvements": improvements,
        "improved_answer": improved_answer,
    }, "local_nlp"


async def career_assistant_reply(
    message: str,
    context_type: str,
    user_profile: Dict[str, Any],
    application_context: Optional[Dict[str, Any]] = None,
    resume_summary: str = "",
) -> Tuple[str, str]:
    system_prompt = (
        "You are JobTrack AI, an expert career strategist, technical mentor, and resume/cover-letter writer. "
        "Give practical, structured, markdown-formatted advice tailored to the user's actual profile, skills, and target applications."
    )
    profile_blob = (
        f"Candidate: {user_profile.get('full_name', '')} | Target Role: {user_profile.get('target_role', '')} | "
        f"Experience: {user_profile.get('experience_years', 0)} yrs | "
        f"Skills: {', '.join(user_profile.get('skills', [])) or 'Not specified'}\n"
        f"Resume Summary: {resume_summary or 'No resume uploaded yet'}"
    )
    app_blob = ""
    if application_context:
        app_blob = (
            f"\nSelected Application: {application_context.get('job_role')} at {application_context.get('company_name')}\n"
            f"Job Description: {str(application_context.get('job_description', ''))[:2000]}"
        )

    user_prompt = f"Mode: {context_type}\n{profile_blob}{app_blob}\n\nUser Request: {message}"
    llm_raw = await _call_llm(system_prompt, user_prompt, json_mode=False)
    if llm_raw:
        return llm_raw.strip(), "llm_api"

    skills = user_profile.get("skills") or ["Python", "React", "SQL"]
    target_role = user_profile.get("target_role") or "Full Stack Engineer"
    name = user_profile.get("full_name") or "Candidate"

    if context_type == "cover_letter":
        company = (application_context or {}).get("company_name") or "your engineering team"
        role = (application_context or {}).get("job_role") or target_role
        reply = (
            f"### Tailored Cover Letter — {role} at {company}\n\n"
            f"Dear Hiring Team at **{company}**,\n\n"
            f"I am excited to apply for the **{role}** position. With hands-on experience in "
            f"**{', '.join(skills[:5])}**, I enjoy turning complex product requirements into reliable, high-performing software.\n\n"
            f"In my recent work, I have designed end-to-end features, optimized API and database performance, and collaborated closely across product and engineering teams. "
            f"My background aligns strongly with {company}'s focus on engineering quality and user impact.\n\n"
            f"I would welcome the opportunity to discuss how my skills in {', '.join(skills[:3])} can contribute to your upcoming roadmap.\n\n"
            f"Best regards,\n**{name}**"
        )
        return reply, "local_nlp"

    if context_type == "skill_roadmap":
        expected = _infer_expected_skills(target_role, "")
        user_set = {s.lower() for s in skills}
        gaps = [s for s in expected if s.lower() not in user_set] or ["System Design", "Docker", "CI/CD"]
        reply = (
            f"### Personalized Skill Roadmap for {target_role}\n\n"
            f"**Current Strengths:** {', '.join(skills[:6])}\n\n"
            f"**Priority Skills to Learn Next:**\n"
            + "\n".join(f"- **{g}** — Build one portfolio project or production-style integration using {g}." for g in gaps[:4])
            + "\n\n**4-Week Action Plan:**\n"
            "1. **Week 1–2:** Deep-dive fundamentals & build a mini-project around your top missing skill.\n"
            "2. **Week 3:** Add automated tests, containerization, and clean documentation.\n"
            "3. **Week 4:** Update your resume bullets with measurable results and practice 2 mock interviews."
        )
        return reply, "local_nlp"

    if context_type == "career_path":
        reply = (
            f"### Career Path Recommendations for {name}\n\n"
            f"Based on your skills ({', '.join(skills[:5])}) and target role (**{target_role}**):\n\n"
            f"1. **Primary Track — {target_role}:** Highest immediate alignment. Focus on system design and measurable project impact.\n"
            "2. **Adjacent Track — AI / Applied ML Engineer:** Leverage Python + API skills to build LLM/RAG-powered workflows.\n"
            "3. **Growth Track — Technical Product / Solutions Engineer:** Ideal if you enjoy architecture discussions and cross-functional leadership.\n\n"
            "*Tip: Configure `GEMINI_API_KEY` or `OPENAI_API_KEY` in `backend/.env` for live generative LLM coaching.*"
        )
        return reply, "local_nlp"

    reply = (
        f"### Career Guidance for {target_role}\n\n"
        f"Here is a focused strategy based on your profile (**{', '.join(skills[:4])}**):\n\n"
        "- **Tailor Every Application:** Match 3–5 exact keywords from the job description in your resume summary and top bullet points.\n"
        "- **Follow Up Strategically:** Send a concise LinkedIn or email follow-up 5–7 days after applying.\n"
        "- **Interview Readiness:** Use the **AI Interview Prep** tab to practice role-specific technical and behavioral answers with STAR framing.\n\n"
        f"*(Running in local NLP mode — add `GEMINI_API_KEY` or `OPENAI_API_KEY` in `backend/.env` for full LLM responses.)*"
    )
    return reply, "local_nlp"
