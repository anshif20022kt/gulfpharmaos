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


class PredictionHistory(Base):
    __tablename__ = "prediction_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    transport_mode: Mapped[str] = mapped_column(String(30), nullable=False)
    planned_transit_days: Mapped[int] = mapped_column(Integer, nullable=False)
    route_risk_score: Mapped[int] = mapped_column(Integer, nullable=False)
    carrier_reliability_score: Mapped[int] = mapped_column(Integer, nullable=False)
    customs_risk_score: Mapped[int] = mapped_column(Integer, nullable=False)
    weather_risk_score: Mapped[int] = mapped_column(Integer, nullable=False)
    documentation_complete: Mapped[bool] = mapped_column(Boolean, nullable=False)
    departure_delay_hours: Mapped[float] = mapped_column(Float, nullable=False)
    congestion_score: Mapped[int] = mapped_column(Integer, nullable=False)
    handover_count: Mapped[int] = mapped_column(Integer, nullable=False)

    prediction: Mapped[int] = mapped_column(Integer, nullable=False)
    result: Mapped[str] = mapped_column(String(30), nullable=False)
    delay_probability: Mapped[float] = mapped_column(Float, nullable=False)
    risk_level: Mapped[str] = mapped_column(String(20), nullable=False)

    model: Mapped[str] = mapped_column(String(100), nullable=False)
    dataset: Mapped[str] = mapped_column(String(100), nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )
