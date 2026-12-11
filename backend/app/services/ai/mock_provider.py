import re
import math
from typing import List, Dict, Any, Optional
from app.services.ai.base import BaseAIService
from app.schemas.ai import AIAnalysisResponse, SubProblemDetected


class MockAIService(BaseAIService):
    """High-fidelity heuristic AI provider for offline, fast, and deterministic local testing."""

    CATEGORY_KEYWORDS = {
        "pothole": ("ROADS", "high", ["pothole", "crater", "asphalt", "road cracked", "uneven road"]),
        "broken_streetlight": ("POWER", "medium", ["streetlight", "street light", "lamp post", "dark road", "wire hanging"]),
        "garbage_accumulation": ("SANITATION", "medium", ["garbage", "trash", "waste", "dump", "stench", "rubbish"]),
        "water_leakage": ("WATER", "high", ["water leak", "pipe burst", "drinking water", "valve leak", "water gushing"]),
        "drainage_blockage": ("DRAINAGE", "high", ["drain", "clogged", "overflowing sewage", "manhole", "culvert", "waterlogging"]),
    }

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
        combined_text = f"{title} {description}".lower()

        # 1. Multi-problem & Category detection
        detected_categories = []
        detected_sub_problems: List[SubProblemDetected] = []
        suggested_dept_code = "ROADS"
        max_priority = "medium"

        for cat_name, (dept_code, priority, keywords) in self.CATEGORY_KEYWORDS.items():
            matches = [kw for kw in keywords if re.search(r"\b" + re.escape(kw) + r"\b", combined_text)]
            if matches:
                detected_categories.append(cat_name)
                suggested_dept_code = dept_code
                if priority == "high":
                    max_priority = "high"
                detected_sub_problems.append(
                    SubProblemDetected(
                        title=f"{cat_name.replace('_', ' ').title()} Issue",
                        description=f"Identified problem related to {', '.join(matches)}",
                        suggested_department_code=dept_code,
                        priority=priority,
                        confidence=0.92,
                    )
                )

        if not detected_categories:
            detected_categories = [category or "general_civic_issue"]
            suggested_dept_code = "ROADS"

        # 2. Fake detection heuristics (spam strings, nonsensical short texts, repetitive characters)
        is_fake = False
        fake_prob = 0.05
        if len(description.strip()) < 15 or re.search(r"(test|asdf|qwerty|foo|fake|lorem ipsum)", combined_text):
            fake_prob = 0.85
            is_fake = True
        elif not media_urls and len(description.strip()) < 25:
            fake_prob = 0.35

        # 3. Duplicate detection (distance within 50 meters and category match)
        is_dup = False
        dup_prob = 0.0
        dup_id = None
        if existing_complaints:
            for item in existing_complaints:
                other_lat = item.get("latitude")
                other_lng = item.get("longitude")
                if other_lat is not None and other_lng is not None:
                    # Simple equirectangular distance in meters
                    dx = (longitude - other_lng) * 111320 * math.cos(math.radians(latitude))
                    dy = (latitude - other_lat) * 110540
                    dist_m = math.sqrt(dx * dx + dy * dy)
                    if dist_m < 75.0 and (item.get("category") in detected_categories or any(c in item.get("title", "").lower() for c in detected_categories)):
                        is_dup = True
                        dup_prob = 0.94
                        dup_id = item.get("id")
                        break

        # 4. Risk scoring
        risk_score = 0.3
        if "drainage_blockage" in detected_categories or "water_leakage" in detected_categories:
            risk_score = 0.78
        if "pothole" in detected_categories and "high" in max_priority:
            risk_score = max(risk_score, 0.65)
        if len(detected_sub_problems) > 1:
            risk_score = min(1.0, risk_score + 0.15)

        return AIAnalysisResponse(
            complaint_id=0,
            categories=detected_categories,
            confidence_score=0.94,
            is_fake=is_fake,
            fake_probability=fake_prob,
            is_duplicate=is_dup,
            duplicate_probability=dup_prob,
            duplicate_complaint_id=dup_id,
            suggested_priority=max_priority,
            suggested_department_name=suggested_dept_code,
            risk_score=risk_score,
            reasoning=f"AI scanned input. Identified {len(detected_sub_problems)} distinct issue(s). Assigned priority: {max_priority.upper()}.",
            sub_problems=detected_sub_problems,
        )

    def transcribe_voice(self, audio_file_path: str) -> str:
        return "Transcribed audio: Severe water leakage and deep pothole causing traffic obstruction."

    def predict_cascade_risk(
        self,
        asset_type: str,
        complaint_count: int,
        weather_alert: Optional[str] = None,
    ) -> Dict[str, Any]:
        base_risk = min(1.0, complaint_count * 0.18)
        if weather_alert and "rain" in weather_alert.lower():
            base_risk = min(1.0, base_risk * 1.5)

        return {
            "asset_type": asset_type,
            "complaint_count": complaint_count,
            "cascade_risk_score": round(base_risk, 2),
            "severity_label": "CRITICAL" if base_risk > 0.75 else "ELEVATED" if base_risk > 0.4 else "NORMAL",
            "recommended_action": "Deploy rapid response engineering crew within 4 hours" if base_risk > 0.75 else "Schedule routine inspection",
        }
