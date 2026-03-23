"""
Train the Tree-Based Meta Learner (RF + XGBoost).

Usage:
    python -m ml.training.train_meta_learner
"""
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
from ml.models.meta_learner import MetaLearner
from ml.data_pipeline.preprocessor import WaterDataPreprocessor
from backend.config.settings import settings
from loguru import logger


def generate_synthetic_data(n: int = 2000):
    """Generate synthetic training data when no real data is available."""
    np.random.seed(42)
    X = np.random.rand(n, 15).astype(np.float32)
    # Contamination driven mostly by arsenic(11), cfu(12), nitrate(6)
    y = (
        0.3 * X[:, 11] +   # arsenic_norm
        0.25 * X[:, 12] +  # cfu_per_ml_norm
        0.2  * X[:, 6]  +  # nitrate_norm
        0.15 * X[:, 0]  +  # turbidity_norm
        0.1  * np.random.rand(n)
    ).clip(0, 1)
    return X, y


def train():
    logger.info("=== Training Meta Learner ===")
    settings.MODEL_DIR.mkdir(parents=True, exist_ok=True)

    # Load or generate data
    data_path = Path("data/training_data.csv")
    if data_path.exists():
        df = pd.read_csv(data_path)
        feature_cols = [c for c in df.columns if c != "contamination_score"]
        X = df[feature_cols].values.astype(np.float32)
        y = df["contamination_score"].values.astype(np.float32)
        logger.info(f"Loaded {len(X)} samples from {data_path}")
    else:
        logger.warning("No training data found. Using synthetic data.")
        X, y = generate_synthetic_data()

    # Preprocess
    preprocessor = WaterDataPreprocessor()
    X_scaled = preprocessor.fit_transform(X)
    preprocessor.save(settings.MODEL_DIR / "scaler.pkl")

    # Split
    X_train, X_val, y_train, y_val = train_test_split(X_scaled, y, test_size=0.2, random_state=42)

    # Train
    model = MetaLearner()
    model.fit(X_train, y_train)

    # Evaluate
    preds = [model.predict(x)[0] for x in X_val]
    mae = mean_absolute_error(y_val, preds)
    r2  = r2_score(y_val, preds)
    logger.info(f"Validation MAE: {mae:.4f} | R²: {r2:.4f}")

    # Save
    model.save(settings.MODEL_DIR / "meta_learner.pkl")
    logger.info("Meta learner saved.")


if __name__ == "__main__":
    train()
