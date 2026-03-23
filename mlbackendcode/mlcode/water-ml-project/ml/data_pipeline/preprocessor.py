import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
import joblib
from pathlib import Path
from loguru import logger


NUMERIC_FEATURES = [
    "turbidity", "tds", "ph", "temperature", "hardness",
    "chlorine_level", "nitrate", "ammonia", "fluoride",
    "sulphate", "iron", "arsenic", "cfu_per_ml",
    "health_urgency_score", "climate_risk_score",
]


class WaterDataPreprocessor:
    """
    Feature engineering and StandardScaler for the meta learner.
    Adds derived features on top of raw sensor values.
    """

    def __init__(self):
        self.scaler = StandardScaler()
        self._fitted = False

    def engineer_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add domain-derived features."""
        df = df.copy()
        # pH deviation from neutral (7.0)
        df["ph_deviation"] = abs(df["ph"] - 7.0)
        # Composite chemical risk
        df["chemical_risk"] = (
            df["nitrate"] / 50 +
            df["arsenic"] / 0.01 +
            df["iron"] / 0.3 +
            df["sulphate"] / 400
        ) / 4
        # Microbial + turbidity interaction
        df["bio_turbidity"] = df["cfu_per_ml"] * df["turbidity"]
        return df

    def fit_transform(self, X: np.ndarray) -> np.ndarray:
        self._fitted = True
        return self.scaler.fit_transform(X)

    def transform(self, X: np.ndarray) -> np.ndarray:
        if not self._fitted:
            logger.warning("Scaler not fitted; returning raw features.")
            return X
        return self.scaler.transform(X)

    def save(self, path: Path):
        path.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(self.scaler, path)
        logger.info(f"Scaler saved to {path}")

    def load(self, path: Path):
        self.scaler = joblib.load(path)
        self._fitted = True
        logger.info(f"Scaler loaded from {path}")
