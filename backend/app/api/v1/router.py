from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth,
    users,
    complaints,
    ai,
    digital_twin,
    analytics,
    audit,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication & RBAC"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(complaints.router, prefix="/complaints", tags=["Complaints Lifecycle"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI Verification & Multi-problem Triage"])
api_router.include_router(digital_twin.router, prefix="/digital-twin", tags=["Digital Twin & Simulation"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Performance & Analytics"])
api_router.include_router(audit.router, prefix="/audit", tags=["Security & Audit Logs"])
