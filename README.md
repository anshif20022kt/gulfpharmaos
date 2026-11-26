# GulfPharmaOS

A pharma logistics dashboard for the Gulf region. It tracks shipments, cold chain status, documents, quotes and alerts, and includes an experimental machine learning model that estimates shipment delay risk.

> **Important:** The ML model is trained on a **synthetic dataset**. Its predictions are for demonstration only and must not be used for real operational decisions.

## Features

- **Dashboard**: shipment summary cards (click any row to filter the watchlist), charts, watchlist and shipment in focus
- **ML Predictions**: enter shipment risk factors and get a delay prediction, probability and risk level (Low, Medium or High). Every prediction is saved and shown in a history table.
- **Analytics**: charts, plus ML insights (which factors drive delays, and delay rate by transport mode)
- **Track & Trace, Documents, Cold Chain, Quotes**: demo workflows
- **Notifications and Settings**: alert switches that are saved in the browser. Email delivery is not connected in this demo.

## Tech stack

- Backend: Python, FastAPI, SQLAlchemy
- ML: scikit-learn (RandomForestClassifier in a Pipeline), pandas, joblib
- Frontend: React, Vite, Tailwind CSS

## Setup

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Train the ML model (only needed if `backend/ml/artifacts/delay_model.joblib` is missing)

```bash
cd backend
source .venv/bin/activate
python ml/generate_dataset.py
python ml/train_model.py
```

### 3. Frontend

```bash
cd frontend
npm install
```

## Run (use two terminals)

**Terminal 1: backend**

```bash
cd backend
source .venv/bin/activate
uvicorn main:app --reload
```

**Terminal 2: frontend**

```bash
cd frontend
npm run dev
```

Then open the address shown by Vite (usually http://localhost:5173).

## ML API

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/ml/health` | Check that the model is loaded |
| POST | `/api/ml/predict-delay` | Predict delay for one shipment (saved to history) |
| GET | `/api/ml/history` | Previous predictions |
| GET | `/api/ml/feature-importance` | Which factors matter most to the model |
| GET | `/api/ml/delay-by-mode` | Historical delay rate by transport mode |
| POST | `/api/ml/predict-batch` | Upload a CSV (max 1,000 rows) and get a delay risk for every row |
| GET | `/api/ml/compare?group_by=...` | Compare shipment groups (transport mode, documentation, customs risk) |
| GET | `/api/ml/compare?group_by=...` | Compare shipment groups (transport mode, documentation, customs risk) |

## Limitations

- The ML model uses synthetic data, so its results are illustrative only.
- Several pages (Documents, Quotes, Cold Chain) use sample data.
- Email alerts are not connected to a mail server.
- Arabic language support is not implemented yet.

## Possible next steps

- Train on real historical shipment data and validate the model
- Real email and SMS alerts
- User accounts and roles
