import json
from pathlib import Path

import joblib
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "data" / "historical_shipments.csv"
ARTIFACT_DIR = BASE_DIR / "artifacts"

ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(DATA_FILE)

target = "is_delayed"

features = [
    "transport_mode",
    "planned_transit_days",
    "route_risk_score",
    "carrier_reliability_score",
    "customs_risk_score",
    "weather_risk_score",
    "documentation_complete",
    "departure_delay_hours",
    "congestion_score",
    "handover_count",
]

X = df[features]
y = df[target]

categorical_features = ["transport_mode"]
numerical_features = [c for c in features if c not in categorical_features]

preprocessor = ColumnTransformer(
    transformers=[
        ("mode", OneHotEncoder(handle_unknown="ignore"), categorical_features),
        ("numbers", "passthrough", numerical_features),
    ]
)

pipeline = Pipeline([
    ("preprocessor", preprocessor),
    ("model", RandomForestClassifier(
        n_estimators=200,
        max_depth=12,
        min_samples_leaf=5,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1,
    )),
])

X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,
    random_state=42,
    stratify=y,
)

pipeline.fit(X_train, y_train)

predictions = pipeline.predict(X_test)
probabilities = pipeline.predict_proba(X_test)[:, 1]

print("\nGULFPHARMAOS - SHIPMENT DELAY MODEL")
print("-----------------------------------")
print("Training records:", len(X_train))
print("Testing records:", len(X_test))
print("Accuracy:", round(accuracy_score(y_test, predictions), 4))
print("ROC-AUC:", round(roc_auc_score(y_test, probabilities), 4))

print("\nClassification report:")
print(classification_report(y_test, predictions))

print("Confusion matrix:")
print(confusion_matrix(y_test, predictions))

model_path = ARTIFACT_DIR / "delay_model.joblib"
joblib.dump(pipeline, model_path)

metadata = {
    "model": "RandomForestClassifier",
    "training_records": len(X_train),
    "testing_records": len(X_test),
    "features": features,
    "dataset": "Synthetic shipment dataset",
    "target": target,
}

with open(ARTIFACT_DIR / "model_metadata.json", "w") as f:
    json.dump(metadata, f, indent=4)

print("\nModel saved:", model_path)
print("Metadata saved successfully.")
