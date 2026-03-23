import numpy as np
import joblib
from pathlib import Path
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import Ridge
from xgboost import XGBRegressor
from loguru import logger


class MetaLearner:
    """
    Tree-Based Meta Learner combining Random Forest + XGBoost.
    RF and XGBoost are base learners; their outputs are stacked
    and passed to a Ridge meta-model for final prediction.

    Outputs:
        contamination_score : float in [0, 1]
        water_purity_score  : float in [0, 1]  (= 1 - contamination_score)
    """

    def __init__(self):
        self.rf_model = RandomForestRegressor(
            n_estimators=200, max_depth=8, random_state=42, n_jobs=-1
        )
        self.xgb_model = XGBRegressor(
            n_estimators=200, max_depth=6, learning_rate=0.05,
            subsample=0.8, colsample_bytree=0.8, random_state=42,
            eval_metric="rmse", verbosity=0,
        )
        self.meta_model = Ridge(alpha=1.0)
        self._fitted = False

    def fit(self, X: np.ndarray, y: np.ndarray):
        """
        X : (n_samples, n_features)  — normalized numeric + NLP scalar features
        y : (n_samples,)             — contamination score labels [0, 1]
        """
        logger.info(f"Training MetaLearner on {X.shape[0]} samples...")
        # Base learner predictions (in-sample, use cross-val in production)
        self.rf_model.fit(X, y)
        self.xgb_model.fit(X, y)
        rf_preds  = self.rf_model.predict(X).reshape(-1, 1)
        xgb_preds = self.xgb_model.predict(X).reshape(-1, 1)
        stacked = np.hstack([rf_preds, xgb_preds])
        self.meta_model.fit(stacked, y)
        self._fitted = True
        logger.info("MetaLearner training complete.")

    def predict(self, x: np.ndarray):
        """
        x : 1-D feature vector
        Returns (contamination_score, water_purity_score)
        """
        if not self._fitted:
            raise RuntimeError("MetaLearner is not fitted yet.")
        x2d = x.reshape(1, -1)
        rf_pred  = self.rf_model.predict(x2d)[0]
        xgb_pred = self.xgb_model.predict(x2d)[0]
        stacked  = np.array([[rf_pred, xgb_pred]])
        contamination = float(np.clip(self.meta_model.predict(stacked)[0], 0, 1))
        return contamination, round(1.0 - contamination, 4)

    def save(self, path: Path):
        path.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(self, path)
        logger.info(f"MetaLearner saved to {path}")

    def load(self, path: Path):
        if not Path(path).exists():
            logger.warning(f"MetaLearner model not found at {path}. Using untrained model.")
            return
        loaded = joblib.load(path)
        self.__dict__.update(loaded.__dict__)
        logger.info(f"MetaLearner loaded from {path}")
