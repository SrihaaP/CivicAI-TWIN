from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from app.schemas.ai import AIAnalysisResponse


class BaseAIService(ABC):
    """Abstract interface for CivicAI Twin multimodal cognitive services."""

    @abstractmethod
    def analyze_complaint(
        self,
        title: str,
        description: str,
        category: Optional[str],
        media_urls: List[str],
        voice_url: Optional[str],
        latitude: float,
        longitude: float,
        existing_complaints: Optional[List[Dict[str, Any]]] = None,
    ) -> AIAnalysisResponse:
        """Perform unified multimodal analysis: category detection, multi-problem splitting,
        fake probability, duplicate detection, and risk scoring."""
        pass

    @abstractmethod
    def transcribe_voice(self, audio_file_path: str) -> str:
        """Transcribe citizen voice note to text."""
        pass

    @abstractmethod
    def predict_cascade_risk(
        self,
        asset_type: str,
        complaint_count: int,
        weather_alert: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Predict infrastructure impact and cascade failure risk for Digital Twin."""
        pass
