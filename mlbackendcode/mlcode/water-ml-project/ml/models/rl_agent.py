import numpy as np
import joblib
from pathlib import Path
from loguru import logger


class RLAgent:
    """
    Simple policy-gradient-inspired RL agent for continuous model improvement.

    Uses feedback (actual vs predicted contamination) as reward signal to
    periodically fine-tune the MetaLearner's meta_model weights.

    In a production system this would use PPO/SAC via stable-baselines3.
    This lightweight version uses a reward-weighted regression update.
    """

    def __init__(self):
        self._meta_learner = None

    def _load_meta_learner(self):
        from ml.models.meta_learner import MetaLearner
        from backend.config.settings import settings
        ml = MetaLearner()
        ml.load(settings.MODEL_DIR / "meta_learner.pkl")
        self._meta_learner = ml

    def _compute_reward(self, predicted: float, actual: float) -> float:
        """Reward = 1 - absolute error. Ranges from -inf (bad) to 1 (perfect)."""
        return 1.0 - abs(predicted - actual)

    def update(self, feedback_docs: list):
        """
        Given a list of feedback documents with actual labels,
        perform a reward-weighted update on the meta model.
        """
        if not feedback_docs:
            logger.warning("No feedback docs provided for RL update.")
            return

        self._load_meta_learner()
        X_update, y_update, weights = [], [], []

        for fb in feedback_docs:
            reading_id = fb.get("reading_id")
            actual = fb.get("actual_contamination")
            if actual is None:
                continue
            # Retrieve the reading features from DB (simplified: use stored scores)
            predicted = fb.get("predicted_contamination", 0.5)
            reward = self._compute_reward(predicted, actual)
            # Only learn from high-reward samples (correct predictions reinforce)
            if reward > 0.5:
                X_update.append([predicted])
                y_update.append(actual)
                weights.append(reward)

        if len(X_update) < 5:
            logger.info("Not enough quality feedback for RL update. Skipping.")
            return

        X = np.array(X_update)
        y = np.array(y_update)
        w = np.array(weights)

        # Reward-weighted refit of meta Ridge model
        from sklearn.linear_model import Ridge
        new_meta = Ridge(alpha=1.0)
        new_meta.fit(X, y, sample_weight=w)
        self._meta_learner.meta_model = new_meta

        # Save updated model
        from backend.config.settings import settings
        self._meta_learner.save(settings.MODEL_DIR / "meta_learner.pkl")
        logger.info(f"RL update applied using {len(X_update)} feedback samples.")
