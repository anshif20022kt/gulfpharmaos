from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class Shipment(Base):
    __tablename__ = "shipments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    batch: Mapped[str] = mapped_column(
        String(50), unique=True, index=True, nullable=False
    )
    product: Mapped[str] = mapped_column(String(200), nullable=False)
    mode: Mapped[str] = mapped_column(String(30), nullable=False)

    from_code: Mapped[str] = mapped_column(String(10), nullable=False)
    from_city: Mapped[str] = mapped_column(String(100), nullable=False)

    to_code: Mapped[str] = mapped_column(String(10), nullable=False)
    to_city: Mapped[str] = mapped_column(String(100), nullable=False)

    # Preserve the current frontend date format, e.g. 28/11/2026.
    eta: Mapped[str] = mapped_column(String(20), nullable=False)

    status: Mapped[str] = mapped_column(String(50), nullable=False)
    progress: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    exception: Mapped[str | None] = mapped_column(String(200), nullable=True)

    temp: Mapped[float] = mapped_column(Float, nullable=False)
    range_min: Mapped[float] = mapped_column(Float, nullable=False)
    range_max: Mapped[float] = mapped_column(Float, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    level: Mapped[str] = mapped_column(String(30), nullable=False)
    text: Mapped[str] = mapped_column(String(500), nullable=False)
    read: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )
