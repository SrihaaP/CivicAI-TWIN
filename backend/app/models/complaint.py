import enum
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, Enum, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base


class ComplaintStatus(str, enum.Enum):
    PENDING_AI = "pending_ai"
    VERIFIED = "verified"
    ASSIGNED = "assigned"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"
    REJECTED = "rejected"
    DUPLICATE = "duplicate"


class ComplaintPriority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    tracking_id = Column(String(32), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)

    citizen_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    department_id = Column(Integer, ForeignKey("departments.id", ondelete="SET NULL"), nullable=True, index=True)
    engineer_id = Column(Integer, ForeignKey("engineers.id", ondelete="SET NULL"), nullable=True, index=True)

    status = Column(Enum(ComplaintStatus), default=ComplaintStatus.PENDING_AI, nullable=False, index=True)
    priority = Column(Enum(ComplaintPriority), default=ComplaintPriority.MEDIUM, nullable=False, index=True)
    category = Column(String(64), nullable=True, index=True)

    # Geospatial location
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    address = Column(String(512), nullable=True)
    ward = Column(String(64), nullable=True, index=True)

    # Media inputs
    media_urls = Column(JSON, default=list, nullable=False)  # list of uploaded photo URLs/paths
    voice_recording_url = Column(String(512), nullable=True)
    voice_transcript = Column(Text, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    resolved_at = Column(DateTime, nullable=True)

    # Relationships
    citizen = relationship("User", back_populates="complaints", foreign_keys=[citizen_id])
    department = relationship("Department", back_populates="complaints", foreign_keys=[department_id])
    assigned_engineer = relationship("Engineer", back_populates="assigned_complaints", foreign_keys=[engineer_id])
    ai_result = relationship("AIResult", back_populates="complaint", uselist=False, cascade="all, delete-orphan", foreign_keys="AIResult.complaint_id")
    sub_problems = relationship("SubProblem", back_populates="parent_complaint", cascade="all, delete-orphan")


class SubProblem(Base):
    __tablename__ = "sub_problems"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    detected_department_id = Column(Integer, ForeignKey("departments.id", ondelete="SET NULL"), nullable=True)
    confidence_score = Column(Float, default=1.0, nullable=False)
    priority = Column(Enum(ComplaintPriority), default=ComplaintPriority.MEDIUM, nullable=False)
    status = Column(Enum(ComplaintStatus), default=ComplaintStatus.PENDING_AI, nullable=False)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    parent_complaint = relationship("Complaint", back_populates="sub_problems")
    department = relationship("Department")
