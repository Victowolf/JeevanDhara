"""
Standalone inference pipeline — can be used outside FastAPI for batch scoring.

Usage:
    from ml.inference.pipeline import InferencePipeline
    pipe = InferencePipeline()
    result = pipe.run(reading_dict)
"""
import numpy as np
from loguru import logger


class InferencePipeline:
    def __init__(self):
        from backend.services.data_service import DataService
        from backend.services.nlp_service import NLPService
        from ml.models.meta_learner import MetaLearner
        from backend.config.settings import settings

        self.data_svc = DataService()
        self.nlp_svc  = NLPService()
        self.meta     = MetaLearner()
        self.meta.load(settings.MODEL_DIR / "meta_learner.pkl")

    def run(self, raw: dict) -> dict:
        """
        raw : flat dict with all IoT, test kit and text fields
        Returns contamination_score, water_purity_score, and feature breakdown.
        """
        # Normalize numeric fields
        from backend.config.settings import settings
        from backend.services.data_service import PARAM_RANGES
        cleaned = dict(raw)
        for key, (lo, hi) in PARAM_RANGES.items():
            val = cleaned.get(key)
            if val is not None:
                cleaned[f"{key}_norm"] = float(np.clip((val - lo) / (hi - lo + 1e-8), 0, 1))

        # NLP
        nlp = self.nlp_svc.process(
            cleaned.get("health_text", ""),
            cleaned.get("climate_text", ""),
        )

        # Feature vector
        feature_keys = [f"{k}_norm" for k in PARAM_RANGES.keys()]
        numeric_vec = np.array([cleaned.get(k, 0.0) for k in feature_keys], dtype=np.float32)
        combined = np.concatenate([
            numeric_vec,
            [nlp["health_urgency_score"], nlp["climate_risk_score"]],
        ])

        contamination, purity = self.meta.predict(combined)
        return {
            "contamination_score":  contamination,
            "water_purity_score":   purity,
            "health_urgency_score": nlp["health_urgency_score"],
            "climate_risk_score":   nlp["climate_risk_score"],
        }
