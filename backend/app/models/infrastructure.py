import enum
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime, Enum, JSON
from app.core.database import Base


class InfrastructureType(str, enum.Enum):
    ROAD_SEGMENT = "road_segment"
    BRIDGE = "bridge"
    WATER_MAIN = "water_main"
    STORM_DRAIN = "storm_drain"
    POWER_GRID = "power_grid"
    TRAFFIC_SIGNAL = "traffic_signal"
    WASTE_FACILITY = "waste_facility"


class InfrastructureStatus(str, enum.Enum):
    OPERATIONAL = "operational"
    DEGRADED = "degraded"
    CRITICAL = "critical"
    UNDER_MAINTENANCE = "under_maintenance"


class Infrastructure(Base):
    __tablename__ = "infrastructure_assets"

    id = Column(Integer, primary_key=True, index=True)
    asset_id = Column(String(64), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    type = Column(Enum(InfrastructureType), nullable=False, index=True)
    status = Column(Enum(InfrastructureStatus), default=InfrastructureStatus.OPERATIONAL, nullable=False, index=True)

    ward = Column(String(64), nullable=True, index=True)
    health_score = Column(Float, default=100.0, nullable=False)  # 0 to 100
    risk_factor = Column(Float, default=0.0, nullable=False)    # 0.0 to 1.0 failure risk

    # Geospatial geometry: geojson-like coordinates or point
    coordinates = Column(JSON, nullable=False)  # {"lat": 12.9716, "lng": 77.5946} or line string

    estimated_population_impact = Column(Integer, default=0, nullable=False)
    last_inspected_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
