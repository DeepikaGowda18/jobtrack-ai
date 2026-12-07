from datetime import datetime, time
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.auth import get_current_user
from app.database import get_db
from app.models import Application, Reminder, User
from app.schemas import ApplicationCreate, ApplicationResponse, ApplicationUpdate

router = APIRouter(prefix="/api/applications", tags=["Job Applications"])


def _sync_application_reminders(db: Session, user_id: int, app: Application) -> None:
    """Create helpful reminders if dates are provided and no matching reminder exists."""
    checks = []
    if app.interview_date:
        checks.append(("interview", f"Interview: {app.job_role} at {app.company_name}", app.interview_date))
    if app.follow_up_date:
        checks.append(("follow_up", f"Follow up with {app.company_name} ({app.job_role})", datetime.combine(app.follow_up_date, time(9, 0))))
    if app.deadline_date:
        checks.append(("deadline", f"Deadline: {app.job_role} at {app.company_name}", datetime.combine(app.deadline_date, time(17, 0))))

    for r_type, title, due in checks:
        exists = (
            db.query(Reminder)
            .filter(
                Reminder.user_id == user_id,
                Reminder.application_id == app.id,
                Reminder.reminder_type == r_type,
            )
            .first()
        )
        if not exists:
            db.add(
                Reminder(
                    user_id=user_id,
                    application_id=app.id,
                    title=title,
                    reminder_type=r_type,
                    due_date=due,
                )
            )
    db.commit()


@router.get("", response_model=List[ApplicationResponse])
def list_applications(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    search: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Application).filter(Application.user_id == current_user.id)
    if status_filter and status_filter != "All":
        query = query.filter(Application.status == status_filter)
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            (Application.company_name.ilike(term))
            | (Application.job_role.ilike(term))
            | (Application.location.ilike(term))
        )
    return query.order_by(Application.application_date.desc(), Application.id.desc()).all()


@router.post("", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
def create_application(
    payload: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    app = Application(user_id=current_user.id, **payload.model_dump())
    db.add(app)
    db.commit()
    db.refresh(app)
    _sync_application_reminders(db, current_user.id, app)
    return app


@router.put("/{app_id}", response_model=ApplicationResponse)
def update_application(
    app_id: int,
    payload: ApplicationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    app = (
        db.query(Application)
        .filter(Application.id == app_id, Application.user_id == current_user.id)
        .first()
    )
    if not app:
        raise HTTPException(status_code=404, detail="Application not found.")

    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(app, key, value)

    db.commit()
    db.refresh(app)
    _sync_application_reminders(db, current_user.id, app)
    return app


@router.delete("/{app_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_application(
    app_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    app = (
        db.query(Application)
        .filter(Application.id == app_id, Application.user_id == current_user.id)
        .first()
    )
    if not app:
        raise HTTPException(status_code=404, detail="Application not found.")
    db.delete(app)
    db.commit()
