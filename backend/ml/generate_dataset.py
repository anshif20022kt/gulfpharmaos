
import csv
import random
from pathlib import Path


# Reproducible synthetic dataset
random.seed(42)

BASE_DIR = Path(__file__).resolve().parent
OUTPUT_FILE = BASE_DIR / "data" / "historical_shipments.csv"

NUMBER_OF_RECORDS = 5000

TRANSPORT_MODES = ["Air", "Sea", "Road"]

MODE_TRANSIT_DAYS = {
    "Air": (1, 7),
    "Sea": (12, 35),
    "Road": (2, 12),
}


def generate_shipment(shipment_number):
    mode = random.choices(
        TRANSPORT_MODES,
        weights=[0.45, 0.25, 0.30],
        k=1,
    )[0]

    planned_transit_days = random.randint(
        *MODE_TRANSIT_DAYS[mode]
    )

    route_risk_score = random.randint(5, 100)
    carrier_reliability_score = random.randint(45, 100)
    customs_risk_score = random.randint(5, 100)
    weather_risk_score = random.randint(0, 100)
    congestion_score = random.randint(0, 100)

    documentation_complete = random.choice([0, 1])

    departure_delay_hours = round(
        random.expovariate(1 / 2.5), 2
    )

    handover_count = random.randint(0, 5)

    mode_delay_factor = {
        "Air": 0.5,
        "Sea": 2.5,
        "Road": 1.2,
    }[mode]

    # Simulate operational factors contributing to delay.
    delay_hours = (
        mode_delay_factor
        + departure_delay_hours
        + customs_risk_score * 0.015
        + weather_risk_score * 0.012
        + congestion_score * 0.015
        + route_risk_score * 0.010
        + (100 - carrier_reliability_score) * 0.015
        + handover_count * 0.25
        + (2 if documentation_complete == 0 else 0)
        + random.gauss(0, 2.2)
    )

    delay_hours = round(max(0, delay_hours), 2)

    # A shipment is considered delayed if it arrives
    # more than six hours after its planned arrival.
    is_delayed = int(delay_hours > 6)

    return {
        "shipment_id": f"SYN-{shipment_number:05d}",
        "transport_mode": mode,
        "planned_transit_days": planned_transit_days,
        "route_risk_score": route_risk_score,
        "carrier_reliability_score": carrier_reliability_score,
        "customs_risk_score": customs_risk_score,
        "weather_risk_score": weather_risk_score,
        "documentation_complete": documentation_complete,
        "departure_delay_hours": departure_delay_hours,
        "congestion_score": congestion_score,
        "handover_count": handover_count,
        "actual_delay_hours": delay_hours,
        "is_delayed": is_delayed,
    }


def main():
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    records = [
        generate_shipment(i)
        for i in range(1, NUMBER_OF_RECORDS + 1)
    ]

    with OUTPUT_FILE.open(
        "w",
        newline="",
        encoding="utf-8",
    ) as file:
        writer = csv.DictWriter(
            file,
            fieldnames=records[0].keys(),
        )
        writer.writeheader()
        writer.writerows(records)

    delayed = sum(row["is_delayed"] for row in records)
    on_time = NUMBER_OF_RECORDS - delayed

    print("GulfPharmaOS synthetic dataset generated")
    print("---------------------------------------")
    print(f"Total records: {NUMBER_OF_RECORDS}")
    print(f"On-time shipments: {on_time}")
    print(f"Delayed shipments: {delayed}")
    print(f"Delay rate: {delayed / NUMBER_OF_RECORDS:.2%}")
    print(f"Output file: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
