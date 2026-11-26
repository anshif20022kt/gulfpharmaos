from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models import Notification

router = APIRouter()


@router.get("/api/notifications")
def list_notifications(db: Session = Depends(get_db)):
    rows = db.query(Notification).order_by(Notification.id).all()
    return [
        {"id": n.id, "level": n.level, "text": n.text, "read": n.read}
        for n in rows
    ]
