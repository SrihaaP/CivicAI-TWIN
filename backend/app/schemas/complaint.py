from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from app.models.complaint import ComplaintStatus, ComplaintPriority


class SubProblemRead(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    detected_department_id: Optional[int] = None
    confidence_score: float
    priority: ComplaintPriority
    status: ComplaintStatus

    class Config:
        from_attributes = True


class ComplaintBase(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    description: str = Field(..., min_length=10)
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    address: Optional[str] = None
    ward: Optional[str] = None
    category: Optional[str] = None


class ComplaintCreate(ComplaintBase):
    media_urls: List[str] = Field(default_factory=list)
    voice_recording_url: Optional[str] = None


class ComplaintRead(ComplaintBase):
    id: int
    tracking_id: str
    citizen_id: int
    department_id: Optional[int] = None
    engineer_id: Optional[int] = None
    status: ComplaintStatus
    priority: ComplaintPriority
    media_urls: List[str]
    voice_recording_url: Optional[str] = None
    voice_transcript: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime] = None
    sub_problems: List[SubProblemRead] = Field(default_factory=list)

    class Config:
        from_attributes = True
