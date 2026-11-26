import io
import json
import re
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel
from pypdf import PdfReader
from sqlalchemy import DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, Session, mapped_column

from database import Base, engine, get_db
from models import Shipment
from tasks_api import create_tasks_for_check, sync_tasks_for_decision

router = APIRouter()

MAX_BYTES = 5 * 1024 * 1024


class DocumentCheck(Base):
    __tablename__ = "document_checks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    batch: Mapped[str | None] = mapped_column(String(50), nullable=True)
    invoice_filename: Mapped[str] = mapped_column(String(255))
    packing_filename: Mapped[str] = mapped_column(String(255))
    result_json: Mapped[str] = mapped_column(Text)
    issues: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(20), default="pending")
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )
    decided_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)


Base.metadata.create_all(bind=engine)

FIELD_LABELS = {
    "document_no": ["Invoice No", "Packing List No", "Document No"],
    "supplier": ["Supplier", "Shipper", "Exporter"],
    "buyer": ["Buyer", "Consignee"],
    "product": ["Product"],
    "batch": ["Batch No", "Batch"],
    "quantity": ["Quantity", "Qty"],
    "gross_weight_kg": ["Gross Weight"],
    "temperature_range": ["Storage Temperature", "Temperature"],
    "total_value": ["Total Value"],
}
NUMERIC_FIELDS = {"quantity", "gross_weight_kg", "total_value"}

COMPARE_FIELDS = [
    ("supplier", "Supplier"),
    ("buyer", "Buyer"),
    ("product", "Product"),
    ("batch", "Batch"),
    ("quantity", "Quantity (units)"),
    ("gross_weight_kg", "Gross weight (kg)"),
    ("temperature_range", "Storage temperature"),
]


def read_text(filename, data):
    name = filename.lower()
    if name.endswith(".pdf"):
        try:
            reader = PdfReader(io.BytesIO(data))
            return "\n".join((page.extract_text() or "") for page in reader.pages)
        except Exception:
            raise HTTPException(status_code=422, detail="Could not read " + filename + " as a PDF.")
    if name.endswith(".txt"):
        return data.decode("utf-8", errors="replace")
    raise HTTPException(status_code=422, detail=filename + ": only PDF and TXT files are supported.")


def detect_type(text):
    upper = text.upper()
    if "COMMERCIAL INVOICE" in upper:
        return "invoice"
    if "PACKING LIST" in upper:
        return "packing"
    return "unknown"


def find_value(text, labels):
    for label in labels:
        pattern = r"^\s*" + re.escape(label) + r"\s*[:\-]\s*(.+?)\s*$"
        match = re.search(pattern, text, re.I | re.M)
        if match:
            return match.group(1)
    return None


def parse_number(raw):
    match = re.search(r"\d[\d,]*(?:\.\d+)?", raw)
    if not match:
        return None
    return float(match.group(0).replace(",", ""))


def parse_range(raw):
    match = re.search(r"(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)", raw)
    if not match:
        return None
    return [float(match.group(1)), float(match.group(2))]


def extract(text):
    out = {}
    for field, labels in FIELD_LABELS.items():
        raw = find_value(text, labels)
        if raw is None:
            out[field] = {"raw": None, "value": None, "confidence": 0.0}
            continue
        if field in NUMERIC_FIELDS:
            value = parse_number(raw)
            confidence = 0.97 if value is not None else 0.4
        elif field == "temperature_range":
            value = parse_range(raw)
            confidence = 0.96 if value is not None else 0.4
        else:
            value = re.sub(r"\s+", " ", raw).strip().lower()
            confidence = 0.95
        out[field] = {"raw": raw, "value": value, "confidence": confidence}
    return out


def iso(value):
    if value is None:
        return None
    if value.tzinfo is None:
        return value.isoformat() + "Z"
    return value.isoformat()


def to_dict(record):
    data = json.loads(record.result_json)
    return {
        "id": record.id,
        "batch": record.batch,
        "invoice_filename": record.invoice_filename,
        "packing_filename": record.packing_filename,
        "issues": record.issues,
        "status": record.status,
        "created_at": iso(record.created_at),
        "decided_at": iso(record.decided_at),
        "rows": data["rows"],
        "checks": data["checks"],
    }


@router.post("/api/documents/check")
async def check_documents(
    invoice: UploadFile = File(...),
    packing: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    texts = {}
    for key, upload in (("invoice", invoice), ("packing", packing)):
        data = await upload.read()
        name = upload.filename or key
        if len(data) > MAX_BYTES:
            raise HTTPException(status_code=413, detail=name + " is larger than 5 MB.")
        text = read_text(name, data)
        if not text.strip():
            raise HTTPException(
                status_code=422,
                detail="No readable text found in " + name + ". Scanned documents need OCR, which is a later step.",
            )
        texts[key] = text

    inv = extract(texts["invoice"])
    pack = extract(texts["packing"])

    rows = []
    for field, label in COMPARE_FIELDS:
        a, b = inv[field], pack[field]
        if a["value"] is None or b["value"] is None:
            result = "missing"
        elif a["value"] == b["value"]:
            result = "match"
        else:
            result = "mismatch"
        rows.append(
            {
                "field": field,
                "label": label,
                "invoice": a["raw"],
                "packing": b["raw"],
                "confidence": round(min(a["confidence"], b["confidence"]), 2),
                "result": result,
            }
        )

    checks = []

    if detect_type(texts["invoice"]) == "invoice":
        checks.append({"name": "Invoice file type", "result": "ok", "detail": "Looks like a commercial invoice."})
    else:
        checks.append({"name": "Invoice file type", "result": "issue", "detail": "The invoice file does not look like a commercial invoice."})

    if detect_type(texts["packing"]) == "packing":
        checks.append({"name": "Packing list file type", "result": "ok", "detail": "Looks like a packing list."})
    else:
        checks.append({"name": "Packing list file type", "result": "issue", "detail": "The packing list file does not look like a packing list."})

    batch_code = inv["batch"]["raw"]
    shipment = None
    if batch_code:
        shipment = db.query(Shipment).filter(Shipment.batch == batch_code).first()

    if batch_code is None:
        checks.append({"name": "Batch in database", "result": "issue", "detail": "No batch number found on the invoice."})
    elif shipment is None:
        checks.append({"name": "Batch in database", "result": "issue", "detail": "Batch " + batch_code + " is not in the shipment database."})
    else:
        checks.append({"name": "Batch in database", "result": "ok", "detail": "Batch " + batch_code + " found: " + shipment.product})
        doc_range = inv["temperature_range"]["value"]
        if doc_range is None:
            checks.append({"name": "Temperature range vs shipment", "result": "issue", "detail": "No temperature range found on the invoice."})
        elif doc_range == [float(shipment.range_min), float(shipment.range_max)]:
            checks.append({"name": "Temperature range vs shipment", "result": "ok", "detail": "The invoice range matches the shipment record."})
        else:
            checks.append(
                {
                    "name": "Temperature range vs shipment",
                    "result": "issue",
                    "detail": "Invoice says " + str(doc_range[0]) + "-" + str(doc_range[1]) + " but the shipment record says " + str(shipment.range_min) + "-" + str(shipment.range_max) + ".",
                }
            )

    issues = sum(1 for r in rows if r["result"] != "match") + sum(1 for c in checks if c["result"] == "issue")

    record = DocumentCheck(
        batch=batch_code,
        invoice_filename=invoice.filename or "invoice",
        packing_filename=packing.filename or "packing list",
        result_json=json.dumps({"rows": rows, "checks": checks}),
        issues=issues,
        status="pending",
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    create_tasks_for_check(db, record)
    return to_dict(record)


@router.get("/api/documents/checks")
def list_checks(db: Session = Depends(get_db)):
    records = db.query(DocumentCheck).order_by(DocumentCheck.id.desc()).limit(20).all()
    return [to_dict(r) for r in records]


class Decision(BaseModel):
    decision: Literal["approved", "rejected", "pending"]


@router.post("/api/documents/checks/{check_id}/decision")
def decide(check_id: int, body: Decision, db: Session = Depends(get_db)):
    record = db.query(DocumentCheck).filter(DocumentCheck.id == check_id).first()
    if record is None:
        raise HTTPException(status_code=404, detail="Check not found")
    record.status = body.decision
    record.decided_at = None if body.decision == "pending" else datetime.now(timezone.utc)
    sync_tasks_for_decision(db, record)
    db.commit()
    db.refresh(record)
    return to_dict(record)
