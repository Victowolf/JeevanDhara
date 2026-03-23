import numpy as np
import asyncio
from pathlib import Path
from backend.services.nlp_service import NLPService
from backend.services.data_service import DataService
from backend.config.settings import settings
from loguru import logger


class PredictionService:
    """
    Orchestrates the full ML prediction pipeline:
    1. NLP processes text features
    2. DataService extracts numeric features
    3. Meta Learner (RF + XGBoost) predicts contamination + purity score
    4. RNN predicts outbreak probability
    5. Feature Importance computed via SHAP
    """

    def __init__(self):
        self._nlp = NLPService()
        self._meta_learner = None
        self._rnn_service = None
        self._model_loaded = False

    def _load_models(self):
        if self._model_loaded:
            return
        from ml.models.meta_learner import MetaLearner
        from backend.services.rnn_service import RNNService
        self._meta_learner = MetaLearner()
        self._meta_learner.load(settings.MODEL_DIR / "meta_learner.pkl")
        self._rnn_service = RNNService()
        self._model_loaded = True
        logger.info("All ML models loaded.")

    async def predict(self, cleaned: dict) -> dict:
        """
        Full forward pass: returns contamination_score, water_purity_score,
        and initial outbreak_score.
        """
        try:
            self._load_models()
        except Exception as e:
            logger.warning(f"Model loading failed (using fallback heuristic): {e}")
            return self._heuristic_predict(cleaned)

        # Step 1: NLP features from text
        nlp_features = self._nlp.process(
            cleaned.get("health_text", ""),
            cleaned.get("climate_text", ""),
        )

        # Step 2: Numeric feature vector
        data_service = DataService()
        numeric_vec = data_service.extract_numeric_features(cleaned)

        # Step 3: Combine features
        combined = np.concatenate([
            numeric_vec,
            [nlp_features["health_urgency_score"], nlp_features["climate_risk_score"]],
        ])

        # Step 4: Meta Learner prediction
        contamination_score, water_purity_score = self._meta_learner.predict(combined)

        return {
            "contamination_score": float(contamination_score),
            "water_purity_score": float(water_purity_score),
            "health_urgency_score": nlp_features["health_urgency_score"],
            "climate_risk_score": nlp_features["climate_risk_score"],
        }

    async def predict_outbreak(self, region: str, historic_docs: list) -> float:
        """Use RNN to predict outbreak probability from historic readings."""
        try:
            self._load_models()
            return await self._rnn_service.predict_outbreak(region, historic_docs)
        except Exception as e:
            logger.warning(f"RNN prediction failed: {e}")
            # Fallback: average contamination score
            scores = [d.get("contamination_score", 0.5) for d in historic_docs]
            return float(np.mean(scores))

    async def trigger_rl_update(self):
        """Triggered when enough feedback is accumulated."""
        logger.info("Starting RL model update...")
        from ml.models.rl_agent import RLAgent
        from backend.utils.db import get_db
        db = get_db()
        feedback_docs = await db["feedback"].find({}).to_list(length=1000)
        agent = RLAgent()
        agent.update(feedback_docs)
        logger.info("RL model update complete.")

    def _heuristic_predict(self, cleaned: dict) -> dict:
        """
        Simple rule-based fallback when models aren't trained yet.
        Uses WHO thresholds to compute a basic contamination score.
        """
        violations = 0
        total = 0

        thresholds = {
            "turbidity": 4.0,
            "tds": 500,
            "ph": (6.5, 8.5),
            "chlorine_level": (0.2, 4.0),
            "nitrate": 50,
            "arsenic": 0.01,
            "cfu_per_ml": 0,
        }

        for param, threshold in thresholds.items():
            val = cleaned.get(param)
            if val is None:
                continue
            total += 1
            if isinstance(threshold, tuple):
                lo, hi = threshold
                if not (lo <= val <= hi):
                    violations += 1
            else:
                if val > threshold:
                    violations += 1

        contamination = violations / max(total, 1)
        return {
            "contamination_score": round(contamination, 3),
            "water_purity_score": round(1.0 - contamination, 3),
            "health_urgency_score": 0.0,
            "climate_risk_score": 0.0,
        }
