import enum
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime, Enum, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base


class EngineerStatus(str, enum.Enum):
    AVAILABLE = "available"
    ASSIGNED = "assigned"
    ON_SITE = "on_site"
    OFFLINE = "offline"


class Engineer(Base):
    __tablename__ = "engineers"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    department_id = Column(Integer, ForeignKey("departments.id", ondelete="RESTRICT"), nullable=False)
    specialization = Column(String(128), nullable=True)
    phone = Column(String(32), nullable=True)
    status = Column(Enum(EngineerStatus), default=EngineerStatus.AVAILABLE, nullable=False, index=True)
    current_latitude = Column(Float, nullable=True)
    current_longitude = Column(Float, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    user = relationship("User", back_populates="engineer_profile")
    department = relationship("Department", back_populates="engineers")
    assigned_complaints = relationship("Complaint", back_populates="assigned_engineer")
