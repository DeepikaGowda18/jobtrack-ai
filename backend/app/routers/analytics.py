from collections import Counter, defaultdict
from datetime import date, datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.auth import get_current_user
from app.database import get_db
from app.models import Application, Reminder, ResumeAnalysis, User

router = APIRouter(prefix="/api/analytics", tags=["Dashboard & Career Analytics"])


@router.get("")
def get_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    apps = db.query(Application).filter(Application.user_id == current_user.id).all()
    reminders = (
        db.query(Reminder)
        .filter(Reminder.user_id == current_user.id, Reminder.is_completed == False)  # noqa: E712
        .order_by(Reminder.due_date.asc())
        .all()
    )
    latest_resume = (
        db.query(ResumeAnalysis)
        .filter(ResumeAnalysis.user_id == current_user.id)
        .order_by(ResumeAnalysis.created_at.desc())
        .first()
    )

    total = len(apps)
    status_counts = Counter(a.status for a in apps)
    applied_count = status_counts.get("Applied", 0)
    shortlisted_count = status_counts.get("Shortlisted", 0)
    interviewing_count = status_counts.get("Interviewing", 0)
    offer_count = status_counts.get("Offer", 0)
    rejected_count = status_counts.get("Rejected", 0)
    saved_count = status_counts.get("Saved", 0)

    now = datetime.utcnow()
    upcoming_interviews = sum(
        1 for a in apps if a.interview_date and a.interview_date >= now
    ) + sum(
        1 for r in reminders if r.reminder_type == "interview" and r.due_date >= now and not r.application_id
    )

    progressed = shortlisted_count + interviewing_count + offer_count
    active_submitted = max(1, total - saved_count)
    interview_conversion_rate = round((progressed / active_submitted) * 100, 1) if total > 0 else 0.0
    success_rate = round((offer_count / active_submitted) * 100, 1) if total > 0 else 0.0

    # Weekly activity over the last 6 weeks
    today = date.today()
    weekly_buckets = defaultdict(lambda: {"applications": 0, "interviews": 0})
    week_labels = []
    for w in range(5, -1, -1):
        start_d = today - timedelta(days=today.weekday() + w * 7)
        label = start_d.strftime("%b %d")
        week_labels.append((start_d, label))

    for app in apps:
        app_d = app.application_date
        for idx, (start_d, label) in enumerate(week_labels):
            end_d = start_d + timedelta(days=6)
            if start_d <= app_d <= end_d:
                weekly_buckets[label]["applications"] += 1
                if app.status in ("Shortlisted", "Interviewing", "Offer"):
                    weekly_buckets[label]["interviews"] += 1
                break

    weekly_activity = [
        {
            "week": label,
            "applications": weekly_buckets[label]["applications"],
            "interviews": weekly_buckets[label]["interviews"],
        }
        for _, label in week_labels
    ]

    status_breakdown = [
        {"name": "Applied", "value": applied_count, "color": "#38bdf8"},
        {"name": "Shortlisted", "value": shortlisted_count, "color": "#a78bfa"},
        {"name": "Interviewing", "value": interviewing_count, "color": "#f59e0b"},
        {"name": "Offer", "value": offer_count, "color": "#10b981"},
        {"name": "Rejected", "value": rejected_count, "color": "#f43f5e"},
        {"name": "Saved", "value": saved_count, "color": "#64748b"},
    ]

    funnel = [
        {"stage": "Submitted", "count": total - saved_count},
        {"stage": "Shortlisted", "count": shortlisted_count + interviewing_count + offer_count},
        {"stage": "Interviewing", "count": interviewing_count + offer_count},
        {"stage": "Offers", "count": offer_count},
    ]

    avg_match = (
        round(sum(a.match_score for a in apps if a.match_score is not None) / max(1, sum(1 for a in apps if a.match_score is not None)), 1)
        if any(a.match_score is not None for a in apps)
        else 0
    )

    return {
        "kpis": {
            "total_applications": total,
            "applied": applied_count,
            "shortlisted": shortlisted_count + interviewing_count,
            "rejected": rejected_count,
            "offers": offer_count,
            "upcoming_interviews": upcoming_interviews,
            "interview_conversion_rate": interview_conversion_rate,
            "success_rate": success_rate,
            "avg_match_score": avg_match,
            "latest_ats_score": latest_resume.ats_score if latest_resume else None,
        },
        "weekly_activity": weekly_activity,
        "status_breakdown": [s for s in status_breakdown if s["value"] > 0] or status_breakdown[:4],
        "funnel": funnel,
        "upcoming_reminders": [
            {
                "id": r.id,
                "title": r.title,
                "reminder_type": r.reminder_type,
                "due_date": r.due_date.isoformat(),
            }
            for r in reminders[:5]
        ],
    }
