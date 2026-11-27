from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from models import Shipment
from schemas import ShipmentCreate, ShipmentUpdate, ShipmentRead

Base.metadata.create_all(bind=engine)

app = FastAPI(title="GulfPharmaOS API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "project": "GulfPharmaOS"}


@app.get("/api/shipments", response_model=list[ShipmentRead])
def get_shipments(db: Session = Depends(get_db)):
    return db.query(Shipment).order_by(Shipment.id).all()


@app.get("/api/shipments/{batch}", response_model=ShipmentRead)
def get_shipment(batch: str, db: Session = Depends(get_db)):
    shipment = db.query(Shipment).filter(Shipment.batch == batch).first()
    if shipment is None:
        raise HTTPException(status_code=404, detail="Shipment not found")
    return shipment


@app.post(
    "/api/shipments",
    response_model=ShipmentRead,
    status_code=status.HTTP_201_CREATED,
)
def create_shipment(
    shipment_data: ShipmentCreate,
    db: Session = Depends(get_db),
):
    existing = (
        db.query(Shipment)
        .filter(Shipment.batch == shipment_data.batch)
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=409,
            detail="A shipment with this batch already exists",
        )

    data = shipment_data.model_dump(by_alias=False)
    temperature_range = data.pop("range")
    data["range_min"] = temperature_range[0]
    data["range_max"] = temperature_range[1]

    shipment = Shipment(**data)
    db.add(shipment)
    db.commit()
    db.refresh(shipment)
    return shipment


@app.put("/api/shipments/{batch}", response_model=ShipmentRead)
def update_shipment(
    batch: str,
    shipment_data: ShipmentUpdate,
    db: Session = Depends(get_db),
):
    shipment = db.query(Shipment).filter(Shipment.batch == batch).first()
    if shipment is None:
        raise HTTPException(status_code=404, detail="Shipment not found")

    updates = shipment_data.model_dump(
        exclude_unset=True,
        by_alias=False,
    )

    temperature_range = updates.pop("range", None)
    if temperature_range is not None:
        shipment.range_min = temperature_range[0]
        shipment.range_max = temperature_range[1]

    for field, value in updates.items():
        setattr(shipment, field, value)

    db.commit()
    db.refresh(shipment)
    return shipment


@app.delete("/api/shipments/{batch}")
def delete_shipment(batch: str, db: Session = Depends(get_db)):
    shipment = db.query(Shipment).filter(Shipment.batch == batch).first()
    if shipment is None:
        raise HTTPException(status_code=404, detail="Shipment not found")

    db.delete(shipment)
    db.commit()

    return {
        "message": "Shipment deleted successfully",
        "batch": batch,
    }


from notifications import router as notifications_router

app.include_router(notifications_router)


from documents_api import router as documents_router

app.include_router(documents_router)


from tasks_api import router as tasks_router

app.include_router(tasks_router)

from ml.prediction_api import router as ml_router

app.include_router(ml_router)


# --- Serve the built frontend (used when deployed as one service) ---
from pathlib import Path as _Path
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

FRONTEND_DIST = _Path(__file__).resolve().parent.parent / "frontend" / "dist"

if (FRONTEND_DIST / "index.html").exists():
    if (FRONTEND_DIST / "assets").exists():
        app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_frontend(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")
        candidate = (FRONTEND_DIST / full_path).resolve()
        if full_path and candidate.is_file() and FRONTEND_DIST.resolve() in candidate.parents:
            return FileResponse(candidate)
        return FileResponse(FRONTEND_DIST / "index.html")

