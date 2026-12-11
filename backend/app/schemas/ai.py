from typing import List, Optional
from pydantic import BaseModel


class SubProblemDetected(BaseModel):
    title: str
    description: str
    suggested_department_code: str
    priority: str
    confidence: float


class AIAnalysisResponse(BaseModel):
    complaint_id: int
    categories: List[str]
    confidence_score: float
    is_fake: bool
    fake_probability: float
    is_duplicate: bool
    duplicate_probability: float
    duplicate_complaint_id: Optional[int] = None
    suggested_priority: str
    suggested_department_id: Optional[int] = None
    suggested_department_name: Optional[str] = None
    risk_score: float
    reasoning: str
    sub_problems: List[SubProblemDetected] = []
