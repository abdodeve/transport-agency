from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import agencies, auth, scan, shipments

app = FastAPI(title="transport-agency")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip() for origin in get_settings().cors_origins.split(",") if origin.strip()
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth.router)
app.include_router(agencies.router)
app.include_router(scan.router)
app.include_router(shipments.router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
