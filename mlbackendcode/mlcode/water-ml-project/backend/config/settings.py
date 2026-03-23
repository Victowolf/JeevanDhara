from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    # Database
    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DB: str = "water_quality"

    # LLM
    ANTHROPIC_API_KEY: str = ""

    # App
    APP_ENV: str = "development"
    APP_PORT: int = 8000
    LOG_LEVEL: str = "INFO"

    # ML
    MODEL_DIR: Path = Path("./ml/saved_models")
    NLP_MODEL_NAME: str = "distilbert-base-uncased"
    RNN_HIDDEN_SIZE: int = 128
    RNN_NUM_LAYERS: int = 2
    SEQUENCE_LENGTH: int = 30

    # Retraining
    RETRAIN_INTERVAL_HOURS: int = 24
    MIN_FEEDBACK_SAMPLES: int = 50

    class Config:
        env_file = ".env"


settings = Settings()
