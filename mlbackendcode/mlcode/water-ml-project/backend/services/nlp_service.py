import numpy as np
from transformers import pipeline, AutoTokenizer, AutoModel
import torch
from backend.config.settings import settings
from loguru import logger


class NLPService:
    """
    Processes unstructured text (health data + climate data) into structured
    numeric feature vectors using a pre-trained transformer model.
    """

    def __init__(self):
        self._model = None
        self._tokenizer = None
        self._sentiment = None

    def _load_models(self):
        if self._model is None:
            logger.info(f"Loading NLP model: {settings.NLP_MODEL_NAME}")
            self._tokenizer = AutoTokenizer.from_pretrained(settings.NLP_MODEL_NAME)
            self._model = AutoModel.from_pretrained(settings.NLP_MODEL_NAME)
            self._model.eval()
            # Sentiment pipeline to detect health urgency
            self._sentiment = pipeline(
                "text-classification",
                model="distilbert-base-uncased-finetuned-sst-2-english",
                device=-1,  # CPU
            )

    def encode_text(self, text: str) -> np.ndarray:
        """Return mean-pooled [CLS] embedding (768-dim) for text."""
        self._load_models()
        inputs = self._tokenizer(
            text, return_tensors="pt", truncation=True, max_length=128, padding=True
        )
        with torch.no_grad():
            outputs = self._model(**inputs)
        # Mean pool the last hidden state
        embedding = outputs.last_hidden_state.mean(dim=1).squeeze().numpy()
        return embedding.astype(np.float32)

    def get_health_urgency_score(self, health_text: str) -> float:
        """
        Returns a [0, 1] urgency score derived from sentiment + keyword matching.
        Higher = more urgent health situation.
        """
        self._load_models()
        # Sentiment-based score
        result = self._sentiment(health_text[:512])[0]
        base_score = result["score"] if result["label"] == "NEGATIVE" else 1 - result["score"]

        # Keyword boosting for water-disease terms
        high_risk_keywords = [
            "cholera", "diarrhea", "dysentery", "typhoid", "hepatitis",
            "outbreak", "epidemic", "contamination", "sick", "hospitalized"
        ]
        text_lower = health_text.lower()
        keyword_boost = sum(0.05 for kw in high_risk_keywords if kw in text_lower)
        return float(min(1.0, base_score + keyword_boost))

    def get_climate_risk_score(self, climate_text: str) -> float:
        """
        Returns a [0, 1] risk score from climate/environment text.
        Flooding, drought, and heat events raise the score.
        """
        high_risk_keywords = [
            "flood", "flooding", "heavy rain", "drought", "heatwave",
            "contaminated", "overflow", "sewage", "storm", "cyclone"
        ]
        text_lower = climate_text.lower()
        score = sum(0.1 for kw in high_risk_keywords if kw in text_lower)
        return float(min(1.0, score))

    def process(self, health_text: str, climate_text: str) -> dict:
        """
        Full NLP processing - returns structured features from raw text.
        """
        health_embedding = self.encode_text(health_text)
        climate_embedding = self.encode_text(climate_text)
        health_urgency = self.get_health_urgency_score(health_text)
        climate_risk = self.get_climate_risk_score(climate_text)

        return {
            "health_embedding": health_embedding,          # 768-dim
            "climate_embedding": climate_embedding,        # 768-dim
            "health_urgency_score": health_urgency,        # scalar
            "climate_risk_score": climate_risk,            # scalar
        }
