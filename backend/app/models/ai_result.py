from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, Float, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base


class AIResult(Base):
    __tablename__ = "ai_results"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id", ondelete="CASCADE"), unique=True, nullable=False)

    detected_categories = Column(JSON, default=list, nullable=False)  # e.g., ["pothole", "water_leakage"]
    confidence_score = Column(Float, default=0.0, nullable=False)
    fake_probability = Column(Float, default=0.0, nullable=False)  # 0.0 to 1.0
    is_flagged_fake = Column(Boolean, default=False, nullable=False)

    duplicate_probability = Column(Float, default=0.0, nullable=False)  # 0.0 to 1.0
    duplicate_of_complaint_id = Column(Integer, ForeignKey("complaints.id", ondelete="SET NULL"), nullable=True)

    risk_score = Column(Float, default=0.0, nullable=False)  # 0.0 to 1.0 (safety hazard/infrastructure risk)
    reasoning_notes = Column(Text, nullable=True)
    multi_problem_count = Column(Integer, default=1, nullable=False)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    complaint = relationship("Complaint", back_populates="ai_result", foreign_keys=[complaint_id])
    duplicate_target = relationship("Complaint", foreign_keys=[duplicate_of_complaint_id])
