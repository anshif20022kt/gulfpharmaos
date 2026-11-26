import json
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import DateTime, Integer, String
from sqlalchemy.orm import Mapped, Session, mapped_column

from database import Base, engine, get_db
from models import Notification

router = APIRouter()

FOLLOW_UP = "Request corrected documents"


def now_utc():
    return datetime.now(timezone.utc)


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(400))
    batch: Mapped[str | None] = mapped_column(String(50), nullable=True)
    priority: Mapped[str] = mapped_column(String(20), default="high")
    status: Mapped[str] = mapped_column(String(20), default="open")
    source: Mapped[str] = mapped_column(String(40), default="manual")
    source_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc)
    done_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)


Base.metadata.create_all(bind=engine)


def iso(value):
    if value is None:
        return None
    if value.tzinfo is None:
        return value.isoformat() + "Z"
    return value.isoformat()


def task_dict(task):
    return {
        "id": task.id,
        "title": task.title,
        "batch": task.batch,
        "priority": task.priority,
        "status": task.status,
        "source": task.source,
        "source_id": task.source_id,
        "created_at": iso(task.created_at),
        "done_at": iso(task.done_at),
    }


def issue_labels(record):
    data = json.loads(record.result_json)
    labels = [r["label"] for r in data["rows"] if r["result"] != "match"]
    labels += [c["name"] for c in data["checks"] if c["result"] == "issue"]
    return labels


def create_tasks_for_check(db, record):
    if record.issues == 0:
        return
    labels = ", ".join(issue_labels(record))
    batch = record.batch or "unknown batch"
    db.add(
        Task(
            title="Resolve document discrepancy for " + batch + ": " + labels,
            batch=record.batch,
            priority="high",
            status="open",
            source="document_check",
            source_id=record.id,
        )
    )
    db.add(
        Notification(
            level="warning",
            text=batch + ": document check #" + str(record.id) + " found " + str(record.issues) + " issue(s) (" + labels + ")",
            read=False,
        )
    )
    db.commit()


def sync_tasks_for_decision(db, record):
    tasks = (
        db.query(Task)
        .filter(Task.source == "document_check", Task.source_id == record.id)
        .all()
    )
    if not tasks:
        return
    batch = record.batch or "unknown batch"
    for task in tasks:
        if record.status == "approved":
            task.status = "done"
            task.done_at = now_utc()
        else:
            task.status = "open"
            task.done_at = None
    if record.status == "rejected" and not any(t.title.startswith(FOLLOW_UP) for t in tasks):
        db.add(
            Task(
                title=FOLLOW_UP + " from the supplier for " + batch,
                batch=record.batch,
                priority="high",
                status="open",
                source="document_check",
                source_id=record.id,
            )
        )
        db.add(
            Notification(
                level="warning",
                text=batch + ": documents rejected, corrected documents requested from the supplier",
                read=False,
            )
        )


@router.get("/api/tasks")
def list_tasks(db: Session = Depends(get_db)):
    tasks = db.query(Task).order_by(Task.id.desc()).limit(50).all()
    return [task_dict(t) for t in tasks]


class TaskStatus(BaseModel):
    status: Literal["open", "done"]


@router.post("/api/tasks/{task_id}/status")
def set_task_status(task_id: int, body: TaskStatus, db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == task_id).first()
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    task.status = body.status
    task.done_at = now_utc() if body.status == "done" else None
    db.commit()
    db.refresh(task)
    return task_dict(task)
