from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, JSON
from app.core.database import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    actor_id = Column(Integer, nullable=True, index=True)
    actor_email = Column(String(255), nullable=True)
    actor_role = Column(String(64), nullable=True, index=True)

    action = Column(String(128), nullable=False, index=True)  # e.g., "USER_REGISTER", "COMPLAINT_CREATED", "STATUS_OVERRIDE"
    resource_type = Column(String(64), nullable=False, index=True)  # e.g., "complaint", "user", "infrastructure"
    resource_id = Column(String(64), nullable=True, index=True)

    details = Column(JSON, default=dict, nullable=False)
    ip_address = Column(String(64), nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
