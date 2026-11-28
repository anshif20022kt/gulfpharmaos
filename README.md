# GulfPharmaOS

A pharma logistics dashboard for the Gulf region. It tracks temperature-controlled shipments, cold chain status, documents and alerts, and adds a machine learning model that estimates the risk of shipment delays.

**Live demo:** https://gulfpharmaos.onrender.com (free hosting, so the first load can take about a minute)

> All data in this project is simulated. The delay model is trained on a synthetic dataset and is for demonstration only. It must not be used for real operational decisions.

## Screenshots

**Dashboard**

![Dashboard](docs/images/dashboard.png)

**ML delay prediction**

![ML prediction](docs/images/ml-prediction.png)

**Batch CSV prediction**

![Batch prediction](docs/images/batch-prediction.png)

**Analytics comparison**

![Analytics](docs/images/analytics.png)

**Cold chain monitoring**

![Cold chain](docs/images/cold-chain.png)

## What it does

- Dashboard with shipment summary cards. Click any row (for example Temperature breach) to filter the watchlist.
- Watchlist with a shipment-in-focus panel, route progress and temperature status
- ML delay prediction for one shipment: delayed or on time, delay probability and a Low, Medium or High risk level. Every prediction is saved and shown in a history table.
- Batch prediction: upload a CSV of up to 1,000 shipments and get a risk level for every row, with a CSV download of the results
- Analytics with comparison switches: group by transport mode, documentation status or customs risk, and compare delay rate and four averages. A feature importance chart shows which factors drive delays.
- Cold chain page with in-range and breach counts and a shortcut to the ML tool
- Track and trace, document checks that raise notifications and tasks, quotes and settings
- Alert settings that are saved in the browser

## Project status

| Component | Status |
|-----------|--------|
| Shipment dashboard, watchlist and filters | Built |
| Cold chain, track and trace, notifications, quotes, documents | Built |
| Delay prediction model, saved history and batch CSV | Built |
| Analytics comparison and feature importance | Built |
| Public demo on Render | Built |
| Training on real shipment history | Planned |
| Email and SMS alerts | Planned |
| User accounts and roles | Planned |
| Arabic language support | Planned |

## Dataset and model (simulated)

- About 5,000 synthetic historical shipments: Air 2,270, Road 1,495, Sea 1,235
- 10 input features: transport mode, planned transit days, route risk, carrier reliability, customs risk, weather risk, documentation complete, departure delay hours, congestion and number of handovers
- Model: scikit-learn RandomForestClassifier inside a Pipeline with one-hot encoding for transport mode
- Risk levels: High at 70% delay probability or more, Medium at 40% or more, otherwise Low
- In the synthetic data the strongest driver is departure delay (about 37% of the model's importance)

## Architecture

React and Vite frontend -> FastAPI backend -> SQLAlchemy and SQLite for shipments, notifications and prediction history -> scikit-learn model loaded with joblib -> deployed on Render as one service (the backend also serves the built frontend)

## Run it on your computer

Use two terminals.

**Terminal 1: backend**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python seed.py
uvicorn main:app --reload
```

**Terminal 2: frontend**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. A sample file for batch prediction is in `sample_data/sample_batch.csv`.

The trained model is already included in `backend/ml/artifacts`. To retrain it, run `python ml/generate_dataset.py` and then `python ml/train_model.py` from the `backend` folder.

## API

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/shipments` | List shipments |
| GET | `/api/ml/health` | Check that the model is loaded |
| POST | `/api/ml/predict-delay` | Predict delay for one shipment (saved to history) |
| GET | `/api/ml/history` | Previous predictions |
| POST | `/api/ml/predict-batch` | Upload a CSV (max 1,000 rows) and get a risk for every row |
| GET | `/api/ml/feature-importance` | Which factors matter most to the model |
| GET | `/api/ml/delay-by-mode` | Historical delay rate by transport mode |
| GET | `/api/ml/compare?group_by=...` | Compare shipment groups (transport mode, documentation, customs risk) |

## Deployment

The live demo runs on Render's free plan. The service sleeps after 15 minutes without traffic and takes about a minute to wake up. Its storage is temporary, so prediction history and uploaded documents reset when the service restarts, and the sample shipments are re-created automatically.

## Limitations

- The model uses synthetic data, so its results are illustrative only
- Email alerts are saved as a setting but no emails are sent
- Arabic is not implemented yet

## Tech stack

Python, FastAPI, SQLAlchemy, SQLite, scikit-learn, pandas, joblib, React, Vite, Tailwind CSS, Render

## Author

Muhammed Anshif KT https://www.linkedin.com/in/muhammedanshifkt/
