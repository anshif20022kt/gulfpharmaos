from database import Base, SessionLocal, engine
from models import Shipment, Notification

Base.metadata.create_all(bind=engine)

shipments = [
    dict(batch="GP-24118", product="Insulin (2-8°C)", mode="Air", from_code="BOM", from_city="Mumbai", to_code="DXB", to_city="Dubai", eta="28/11/2026", status="In Transit", progress=70, exception=None, temp=4.2, range_min=2, range_max=8),
    dict(batch="GP-24107", product="Vaccines (2-8°C)", mode="Sea", from_code="ANR", from_city="Antwerp", to_code="AUH", to_city="Abu Dhabi", eta="02/12/2026", status="Booked", progress=15, exception="Delay risk", temp=5.1, range_min=2, range_max=8),
    dict(batch="GP-24093", product="Biologics (2-8°C)", mode="Air", from_code="FRA", from_city="Frankfurt", to_code="DXB", to_city="Dubai", eta="26/11/2026", status="In Transit", progress=85, exception="Temperature breach", temp=9.4, range_min=2, range_max=8),
    dict(batch="GP-24081", product="Antibiotics (15-25°C)", mode="Road", from_code="DXB", from_city="Dubai", to_code="RUH", to_city="Riyadh", eta="27/11/2026", status="In Transit", progress=55, exception="Missing documents", temp=21.3, range_min=15, range_max=25),
    dict(batch="GP-24066", product="Oncology drugs (2-8°C)", mode="Air", from_code="ZRH", from_city="Zurich", to_code="DXB", to_city="Dubai", eta="24/11/2026", status="Delivered", progress=100, exception=None, temp=4.8, range_min=2, range_max=8),
]

notifications = [
    dict(level="critical", text="GP-24093: temperature reached 9.4°C (limit 8°C)", read=False),
    dict(level="warning", text="GP-24107: delay risk detected on Antwerp → Abu Dhabi", read=False),
    dict(level="warning", text="GP-24081: certificate of origin is missing", read=False),
    dict(level="info", text="GP-24066 delivered to Dubai warehouse", read=True),
]

db = SessionLocal()
try:
    added = 0
    for s in shipments:
        if db.query(Shipment).filter(Shipment.batch == s["batch"]).first() is None:
            db.add(Shipment(**s))
            added += 1
    if db.query(Notification).count() == 0:
        db.add_all([Notification(**n) for n in notifications])
    db.commit()
    print("Shipments added:", added)
    print("Shipments in database:", db.query(Shipment).count())
    print("Notifications in database:", db.query(Notification).count())
finally:
    db.close()
