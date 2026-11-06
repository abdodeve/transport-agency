from fastapi import FastAPI

from app.routers import agencies, auth, scan, shipments

app = FastAPI(title="transport-agency")
app.include_router(auth.router)
app.include_router(agencies.router)
app.include_router(scan.router)
app.include_router(shipments.router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
