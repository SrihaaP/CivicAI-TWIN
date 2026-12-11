from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.user import User, Role
from app.models.infrastructure import Infrastructure, InfrastructureType, InfrastructureStatus
from app.models.complaint import Complaint
from app.api.deps import require_roles
from app.services.ai.factory import get_ai_service

router = APIRouter()


class SimulationRequest(BaseModel):
    rainfall_mm: float = 0.0
    drainage_blockage_severity: float = 0.0  # 0.0 to 1.0
    power_grid_load_pct: float = 0.0        # 0 to 100%
    affected_ward: Optional[str] = "Ward 12"


@router.get("/nodes")
def get_infrastructure_nodes(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([Role.GOVERNMENT_OFFICIAL, Role.MUNICIPAL_AUTHORITY, Role.ADMIN])),
):
    """Retrieve city infrastructure nodes for the Digital Twin geospatial layer."""
    # Seed baseline assets if empty
    assets = db.query(Infrastructure).all()
    if not assets:
        sample_assets = [
            {
                "asset_id": "INFRA-RD-101",
                "name": "MG Road Arterial Corridor",
                "type": InfrastructureType.ROAD_SEGMENT,
                "status": InfrastructureStatus.OPERATIONAL,
                "ward": "Ward 12",
                "health_score": 82.0,
                "risk_factor": 0.18,
                "coordinates": {"lat": 12.9716, "lng": 77.5946},
                "estimated_population_impact": 45000,
            },
            {
                "asset_id": "INFRA-DRN-204",
                "name": "Central Stormwater Canal #4",
                "type": InfrastructureType.STORM_DRAIN,
                "status": InfrastructureStatus.DEGRADED,
                "ward": "Ward 12",
                "health_score": 45.0,
                "risk_factor": 0.65,
                "coordinates": {"lat": 12.9750, "lng": 77.5980},
                "estimated_population_impact": 78000,
            },
            {
                "asset_id": "INFRA-PWR-309",
                "name": "Substation 33kV South Hub",
                "type": InfrastructureType.POWER_GRID,
                "status": InfrastructureStatus.OPERATIONAL,
                "ward": "Ward 14",
                "health_score": 91.0,
                "risk_factor": 0.12,
                "coordinates": {"lat": 12.9680, "lng": 77.5910},
                "estimated_population_impact": 110000,
            },
            {
                "asset_id": "INFRA-WTR-402",
                "name": "Water Distribution Pipeline Grid B",
                "type": InfrastructureType.WATER_MAIN,
                "status": InfrastructureStatus.DEGRADED,
                "ward": "Ward 12",
                "health_score": 58.0,
                "risk_factor": 0.42,
                "coordinates": {"lat": 12.9730, "lng": 77.5930},
                "estimated_population_impact": 62000,
            },
        ]
        for a in sample_assets:
            db.add(Infrastructure(**a))
        db.commit()
        assets = db.query(Infrastructure).all()

    return [
        {
            "id": a.id,
            "asset_id": a.asset_id,
            "name": a.name,
            "type": a.type.value,
            "status": a.status.value,
            "ward": a.ward,
            "health_score": a.health_score,
            "risk_factor": a.risk_factor,
            "coordinates": a.coordinates,
            "estimated_population_impact": a.estimated_population_impact,
        }
        for a in assets
    ]


@router.post("/simulate")
def run_innovation_simulation(
    payload: SimulationRequest,
    current_user: User = Depends(require_roles([Role.GOVERNMENT_OFFICIAL, Role.ADMIN])),
    db: Session = Depends(get_db),
):
    """Run an innovation and urban impact cascade simulation."""
    ai_service = get_ai_service()

    # Calculate systemic flood risk
    flood_cascade_index = min(100.0, (payload.rainfall_mm * 0.75) + (payload.drainage_blockage_severity * 45.0))
    grid_failure_risk = min(100.0, (payload.power_grid_load_pct * 0.6) + (flood_cascade_index * 0.35))

    prediction = ai_service.predict_cascade_risk(
        asset_type="Stormwater & Transit Grid",
        complaint_count=int(payload.drainage_blockage_severity * 20),
        weather_alert="Heavy Monsoon Alert" if payload.rainfall_mm > 40 else None,
    )

    return {
        "simulation_parameters": payload.model_dump(),
        "calculated_flood_risk_pct": round(flood_cascade_index, 1),
        "grid_failure_risk_pct": round(grid_failure_risk, 1),
        "criticality": "HIGH_ALERT" if flood_cascade_index > 65 else "MODERATE" if flood_cascade_index > 35 else "STABLE",
        "projected_economic_impact_usd": int(flood_cascade_index * 14500),
        "recommended_policy_action": prediction.get("recommended_action"),
        "ai_prediction": prediction,
    }
