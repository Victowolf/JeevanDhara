import anthropic
from backend.models.health_data import RegionReport
from backend.config.settings import settings
from backend.services.rnn_service import RNNService
from loguru import logger
from datetime import datetime


RISK_THRESHOLDS = {
    "LOW":      (0.0,  0.25),
    "MEDIUM":   (0.25, 0.50),
    "HIGH":     (0.50, 0.75),
    "CRITICAL": (0.75, 1.01),
}


def get_risk_level(contamination_score: float) -> str:
    for level, (lo, hi) in RISK_THRESHOLDS.items():
        if lo <= contamination_score < hi:
            return level
    return "UNKNOWN"


class ReportService:
    """
    Uses the Anthropic LLM to generate a structured, human-readable
    region-wise water quality final report.
    """

    def __init__(self):
        self._client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)

    async def generate(self, region: str, latest_reading: dict) -> RegionReport:
        contamination_score = latest_reading.get("contamination_score", 0.5)
        water_purity_score = latest_reading.get("water_purity_score", 0.5)
        outbreak_probability = latest_reading.get("outbreak_score", 0.0)
        risk_level = get_risk_level(contamination_score)

        # Build context for LLM
        context = f"""
Region: {region}
Contamination Score: {contamination_score:.3f} (0=clean, 1=highly contaminated)
Water Purity Score: {water_purity_score:.3f}
Outbreak Probability: {outbreak_probability:.3f}
Risk Level: {risk_level}

IoT Readings:
- Turbidity: {latest_reading.get('turbidity', 'N/A')} NTU
- TDS: {latest_reading.get('tds', 'N/A')} ppm
- pH: {latest_reading.get('ph', 'N/A')}
- Temperature: {latest_reading.get('temperature', 'N/A')} °C

Rapid Test:
- Chlorine: {latest_reading.get('chlorine_level', 'N/A')} mg/L
- Nitrate: {latest_reading.get('nitrate', 'N/A')} mg/L
- Arsenic: {latest_reading.get('arsenic', 'N/A')} mg/L
- Iron: {latest_reading.get('iron', 'N/A')} mg/L

Microbial Count (CFU/mL): {latest_reading.get('cfu_per_ml', 'N/A')}
Health Text: {latest_reading.get('health_text', 'None')}
Climate Text: {latest_reading.get('climate_text', 'None')}
"""

        prompt = f"""You are a water quality and public health expert. 
Based on the following water quality data, provide a concise report with 3-5 specific recommended actions.
Return ONLY a JSON object with keys: "summary" (2-3 sentences), "recommended_actions" (list of 3-5 strings).

{context}"""

        recommended_actions = [
            "Conduct immediate water quality investigation",
            "Issue public health advisory",
            "Deploy water treatment resources",
        ]
        llm_report = ""

        if settings.ANTHROPIC_API_KEY:
            try:
                message = self._client.messages.create(
                    model="claude-sonnet-4-20250514",
                    max_tokens=512,
                    messages=[{"role": "user", "content": prompt}],
                )
                import json
                content = message.content[0].text
                parsed = json.loads(content)
                recommended_actions = parsed.get("recommended_actions", recommended_actions)
                llm_report = parsed.get("summary", "")
                logger.info(f"LLM report generated for {region}")
            except Exception as e:
                logger.warning(f"LLM report generation failed: {e}. Using fallback.")
        else:
            llm_report = f"Water quality assessment for {region}. Risk level: {risk_level}."
            if risk_level in ("HIGH", "CRITICAL"):
                recommended_actions = [
                    "Issue immediate boil-water advisory",
                    "Deploy emergency water treatment units",
                    "Notify district health authorities",
                    "Test all distribution points",
                    "Investigate contamination source",
                ]

        return RegionReport(
            region=region,
            generated_at=datetime.utcnow(),
            contamination_score=contamination_score,
            risk_level=risk_level,
            outbreak_probability=outbreak_probability,
            recommended_actions=recommended_actions,
            raw_llm_report=llm_report,
        )
