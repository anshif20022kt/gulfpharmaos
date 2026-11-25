from fastapi import FastAPI

app = FastAPI(title="GulfPharmaOS API")

@app.get("/health")
def health():
    return {"status": "ok", "project": "GulfPharmaOS"}
