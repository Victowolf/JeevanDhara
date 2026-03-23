import numpy as np
import torch
import asyncio
from backend.config.settings import settings
from loguru import logger


class RNNService:
    """
    Uses a pre-trained GRU/LSTM model to forecast outbreak probability
    from a sequence of historic water quality readings.
    """

    def __init__(self):
        self._model = None

    def _load_model(self):
        if self._model is not None:
            return
        from ml.models.rnn_model import OutbreakRNN
        model_path = settings.MODEL_DIR / "rnn_outbreak.pt"
        self._model = OutbreakRNN(
            input_size=15,
            hidden_size=settings.RNN_HIDDEN_SIZE,
            num_layers=settings.RNN_NUM_LAYERS,
            output_size=1,
        )
        if model_path.exists():
            self._model.load_state_dict(torch.load(str(model_path), map_location="cpu"))
            logger.info("RNN model loaded from disk.")
        else:
            logger.warning("RNN model file not found. Using untrained model.")
        self._model.eval()

    async def predict_outbreak(self, region: str, historic_docs: list) -> float:
        """
        Build a sequence tensor from the last N readings and run inference.
        Returns a float in [0, 1] = outbreak probability.
        """
        self._load_model()
        seq = self._build_sequence(historic_docs)
        # seq shape: (seq_len, features)
        tensor = torch.tensor(seq, dtype=torch.float32).unsqueeze(0)  # (1, seq_len, features)

        with torch.no_grad():
            output = self._model(tensor)
        prob = torch.sigmoid(output).item()
        logger.info(f"Outbreak probability for {region}: {prob:.4f}")
        return float(prob)

    def _build_sequence(self, docs: list) -> np.ndarray:
        """Extract fixed numeric features from each document in chronological order."""
        FEATURE_KEYS = [
            "turbidity_norm", "tds_norm", "ph_norm", "temperature_norm",
            "hardness_norm", "chlorine_level_norm", "nitrate_norm",
            "ammonia_norm", "fluoride_norm", "sulphate_norm",
            "iron_norm", "arsenic_norm", "cfu_per_ml_norm",
            "contamination_score", "water_purity_score"
        ]
        rows = []
        for doc in reversed(docs):  # chronological order
            row = [float(doc.get(k, 0.0)) for k in FEATURE_KEYS]
            rows.append(row)
        arr = np.array(rows, dtype=np.float32)
        # Pad or truncate to SEQUENCE_LENGTH
        seq_len = settings.SEQUENCE_LENGTH
        if len(arr) < seq_len:
            pad = np.zeros((seq_len - len(arr), arr.shape[1]), dtype=np.float32)
            arr = np.vstack([pad, arr])
        else:
            arr = arr[-seq_len:]
        return arr
