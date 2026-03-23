import numpy as np
import pandas as pd
from backend.models.water_reading import WaterReadingCreate
from loguru import logger

# WHO / BIS safe water parameter ranges for normalization
PARAM_RANGES = {
    "turbidity":      (0, 100),   # NTU
    "tds":            (0, 1000),  # ppm
    "ph":             (6.5, 8.5),
    "temperature":    (5, 45),    # Celsius
    "hardness":       (0, 500),   # mg/L
    "chlorine_level": (0, 5),     # mg/L
    "nitrate":        (0, 50),    # mg/L
    "ammonia":        (0, 1.5),   # mg/L
    "fluoride":       (0, 1.5),   # mg/L
    "sulphate":       (0, 400),   # mg/L
    "iron":           (0, 0.3),   # mg/L
    "arsenic":        (0, 0.01),  # mg/L
    "cfu_per_ml":     (0, 1000),  # CFU/mL
}


class DataService:
    def clean_and_normalize(self, reading: WaterReadingCreate) -> dict:
        """
        Flatten, clip outliers, and min-max normalize all numeric features.
        Returns a flat dict suitable for ML models.
        """
        flat = self._flatten(reading)
        flat = self._clip_outliers(flat)
        flat = self._normalize(flat)
        logger.debug(f"Cleaned reading for region {reading.region}: {flat}")
        return flat

    def _flatten(self, reading: WaterReadingCreate) -> dict:
        d = {}
        for k, v in reading.iot.model_dump().items():
            d[k] = v
        for k, v in reading.rapid_test.model_dump().items():
            d[k] = v
        d["cfu_per_ml"] = reading.manual_input.cfu_per_ml
        d["health_text"] = reading.manual_input.local_ppl_health_data
        d["climate_text"] = reading.manual_input.environmental_climate_data
        d["region"] = reading.region
        d["timestamp"] = reading.timestamp
        return d

    def _clip_outliers(self, data: dict) -> dict:
        """Clip numeric values to plausible physical ranges."""
        for key, (lo, hi) in PARAM_RANGES.items():
            if key in data and isinstance(data[key], (int, float)):
                data[key] = float(np.clip(data[key], lo, hi))
        return data

    def _normalize(self, data: dict) -> dict:
        """Min-max normalize numeric parameters to [0, 1]."""
        for key, (lo, hi) in PARAM_RANGES.items():
            if key in data and isinstance(data[key], (int, float)):
                data[f"{key}_norm"] = (data[key] - lo) / (hi - lo + 1e-8)
        return data

    def extract_numeric_features(self, cleaned: dict) -> np.ndarray:
        """Extract a fixed-length numeric feature vector for ML models."""
        keys = [f"{k}_norm" for k in PARAM_RANGES.keys()]
        return np.array([cleaned.get(k, 0.0) for k in keys], dtype=np.float32)
