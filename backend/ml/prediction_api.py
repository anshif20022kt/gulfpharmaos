from pathlib import Path
from typing import Literal

import joblib
import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import get_db
from models import PredictionHistory

router = APIRouter(prefix="/api/ml", tags=["Machine Learning"])

MODEL_PATH = (
    Path(__file__).resolve().parent
    / "artifacts"
    / "delay_model.joblib"
)

_model = None


class DelayPredictionInput(BaseModel):
    transport_mode: Literal["Air", "Sea", "Road"]
    planned_transit_days: int = Field(gt=0)
    route_risk_score: int = Field(ge=0, le=100)
    carrier_reliability_score: int = Field(ge=0, le=100)
    customs_risk_score: int = Field(ge=0, le=100)
    weather_risk_score: int = Field(ge=0, le=100)
    documentation_complete: bool
    departure_delay_hours: float = Field(ge=0)
    congestion_score: int = Field(ge=0, le=100)
    handover_count: int = Field(ge=0)


def get_model():
    global _model

    if _model is None:
        if not MODEL_PATH.exists():
            raise HTTPException(
                status_code=503,
                detail="Delay prediction model is not available.",
            )
        try:
            _model = joblib.load(MODEL_PATH)
        except Exception:
            raise HTTPException(
                status_code=503,
                detail="Could not load the delay prediction model.",
            )

    return _model


@router.get("/health")
def ml_health():
    return {
        "status": "ready" if MODEL_PATH.exists() else "model_missing",
        "model": "RandomForestClassifier",
        "dataset": "Synthetic shipment dataset",
    }


@router.post("/predict-delay")
def predict_delay(
    data: DelayPredictionInput,
    db: Session = Depends(get_db),
):
    model = get_model()

    features = data.model_dump()
    features["documentation_complete"] = int(
        features["documentation_complete"]
    )

    input_data = pd.DataFrame([features])

    prediction = int(model.predict(input_data)[0])
    probability = float(model.predict_proba(input_data)[0][1])

    if probability >= 0.70:
        risk_level = "High"
    elif probability >= 0.40:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    result = "Delayed" if prediction else "On time"

    record = PredictionHistory(
        **data.model_dump(),
        prediction=prediction,
        result=result,
        delay_probability=round(probability, 4),
        risk_level=risk_level,
        model="RandomForestClassifier",
        dataset="Synthetic shipment dataset",
    )

    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "id": record.id,
        "prediction": prediction,
        "result": result,
        "delay_probability": round(probability, 4),
        "delay_probability_percent": round(probability * 100, 2),
        "risk_level": risk_level,
        "model": "RandomForestClassifier",
        "dataset": "Synthetic shipment dataset",
        "created_at": record.created_at.isoformat(),
        "disclaimer": "Experimental prediction based on synthetic training data.",
    }


@router.get("/history")
def get_prediction_history(
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    records = (
        db.query(PredictionHistory)
        .order_by(PredictionHistory.created_at.desc())
        .limit(limit)
        .all()
    )

    return [
        {
            "id": record.id,
            "transport_mode": record.transport_mode,
            "planned_transit_days": record.planned_transit_days,
            "prediction": record.prediction,
            "result": record.result,
            "delay_probability": record.delay_probability,
            "delay_probability_percent": round(
                record.delay_probability * 100, 2
            ),
            "risk_level": record.risk_level,
            "created_at": record.created_at.isoformat(),
        }
        for record in records
    ]


@router.get("/feature-importance")
def feature_importance():
    model = get_model()
    names = model.named_steps["preprocessor"].get_feature_names_out()
    scores = model.named_steps["model"].feature_importances_

    totals = {}
    for name, score in zip(names, scores):
        clean = name.split("__", 1)[-1]
        if clean.startswith("transport_mode_"):
            clean = "transport_mode"
        totals[clean] = totals.get(clean, 0) + float(score)

    ranked = sorted(totals.items(), key=lambda item: item[1], reverse=True)
    return [
        {"feature": key, "importance": round(value, 4)}
        for key, value in ranked
    ]


@router.get("/delay-by-mode")
def delay_by_mode():
    data_file = Path(__file__).resolve().parent / "data" / "historical_shipments.csv"
    df = pd.read_csv(data_file)
    grouped = df.groupby("transport_mode")["is_delayed"].agg(["mean", "count"]).reset_index()

    return [
        {
            "transport_mode": row["transport_mode"],
            "delay_rate_percent": round(float(row["mean"]) * 100, 1),
            "shipments": int(row["count"]),
        }
        for _, row in grouped.iterrows()
    ]


@router.get("/compare")
def compare(group_by: Literal["transport_mode", "documentation_complete", "customs_band"] = "transport_mode"):
    data_file = Path(__file__).resolve().parent / "data" / "historical_shipments.csv"
    df = pd.read_csv(data_file)

    if group_by == "documentation_complete":
        df["group"] = df["documentation_complete"].astype(int).map({1: "Complete", 0: "Incomplete"})
    elif group_by == "customs_band":
        df["group"] = pd.cut(
            df["customs_risk_score"],
            bins=[-1, 33, 66, 100],
            labels=["Low (0-33)", "Medium (34-66)", "High (67-100)"],
        ).astype(str)
    else:
        df["group"] = df["transport_mode"]

    grouped = df.groupby("group").agg(
        shipments=("is_delayed", "size"),
        delay_rate=("is_delayed", "mean"),
        avg_departure_delay=("departure_delay_hours", "mean"),
        avg_congestion=("congestion_score", "mean"),
        avg_customs_risk=("customs_risk_score", "mean"),
        avg_route_risk=("route_risk_score", "mean"),
    ).reset_index()

    return [
        {
            "group": row["group"],
            "shipments": int(row["shipments"]),
            "delay_rate_percent": round(float(row["delay_rate"]) * 100, 1),
            "avg_departure_delay": round(float(row["avg_departure_delay"]), 1),
            "avg_congestion": round(float(row["avg_congestion"]), 1),
            "avg_customs_risk": round(float(row["avg_customs_risk"]), 1),
            "avg_route_risk": round(float(row["avg_route_risk"]), 1),
        }
        for _, row in grouped.iterrows()
    ]
