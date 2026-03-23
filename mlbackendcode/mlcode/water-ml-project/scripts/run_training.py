"""
Train all ML models in order.

Usage:
    python scripts/run_training.py
"""
from loguru import logger

if __name__ == "__main__":
    logger.info("Step 1/2 — Training Meta Learner...")
    from ml.training.train_meta_learner import train as train_meta
    train_meta()

    logger.info("Step 2/2 — Training RNN Outbreak Model...")
    from ml.training.train_rnn import train as train_rnn
    train_rnn()

    logger.info("All models trained successfully.")
