from typing import List, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.api.deps import get_current_user
from app.models.user import User
from app.services.ai.factory import get_ai_service
from app.schemas.ai import AIAnalysisResponse

router = APIRouter()


class AnalyzeRequest(BaseModel):
    title: str
    description: str
    category: Optional[str] = None
    media_urls: List[str] = []
    voice_url: Optional[str] = None
    latitude: float
    longitude: float


@router.post("/preview", response_model=AIAnalysisResponse)
def preview_ai_analysis(
    payload: AnalyzeRequest,
    current_user: User = Depends(get_current_user),
):
    """Real-time preview endpoint allowing citizens/officers to inspect AI categorizations,
    multi-problem breakdown, fake score, and routing suggestion before final submission."""
    ai_service = get_ai_service()
    result = ai_service.analyze_complaint(
        title=payload.title,
        description=payload.description,
        category=payload.category,
        media_urls=payload.media_urls,
        voice_url=payload.voice_url,
        latitude=payload.latitude,
        longitude=payload.longitude,
    )
    return result
