import numpy as np
import shap
import joblib
from pathlib import Path
from loguru import logger


class FeatureImportanceAnalyzer:
    FEATURE_NAMES = [
        "turbidity", "tds", "ph", "temperature", "hardness",
        "chlorine_level", "nitrate", "ammonia", "fluoride",
        "sulphate", "iron", "arsenic", "cfu_per_ml",
        "health_urgency_score", "climate_risk_score",
    ]

    def __init__(self):
        self._explainer = None
        self._model = None

    def _load(self):
        if self._model is None:
            from ml.models.meta_learner import MetaLearner
            from backend.config.settings import settings
            ml = MetaLearner()
            ml.load(settings.MODEL_DIR / "meta_learner.pkl")
            self._model = ml.xgb_model
            self._explainer = shap.TreeExplainer(self._model)

    def explain(self, doc: dict) -> dict:
        self._load()
        features = np.array([
            doc.get(f"{k}_norm", doc.get(k, 0.0)) for k in self.FEATURE_NAMES
        ], dtype=np.float32).reshape(1, -1)
        shap_values = self._explainer.shap_values(features)[0]
        importance = {
            name: round(float(val), 5)
            for name, val in zip(self.FEATURE_NAMES, shap_values)
        }
        sorted_importance = dict(
            sorted(importance.items(), key=lambda x: abs(x[1]), reverse=True)
        )
        return sorted_importance
