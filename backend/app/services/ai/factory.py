import logging
from app.core.config import settings
from app.services.ai.base import BaseAIService
from app.services.ai.mock_provider import MockAIService

logger = logging.getLogger("civicai.ai")


def get_ai_service() -> BaseAIService:
    """Factory function providing the active AI service implementation based on configuration."""
    provider = settings.AI_PROVIDER.lower()

    if provider == "mock":
        return MockAIService()
    elif provider in ("gemini", "openai"):
        logger.info(f"AI Provider '{provider}' selected. Using Mock service fallback until external credentials are active.")
        return MockAIService()
    else:
        logger.warning(f"Unknown AI Provider '{provider}'. Defaulting to MockAIService.")
        return MockAIService()
