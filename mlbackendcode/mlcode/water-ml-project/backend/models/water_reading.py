from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


# ── IoT Sensor Parameters ────────────────────────────────────────────
class IoTParameters(BaseModel):
    turbidity: float = Field(..., description="NTU units")
    tds: float = Field(..., description="Total Dissolved Solids (ppm)")
    ph: float = Field(..., ge=0, le=14, description="pH level")
    temperature: float = Field(..., description="Celsius")
    hardness: float = Field(..., description="mg/L CaCO3")


# ── Rapid Testing Kit ────────────────────────────────────────────────
class RapidTestParameters(BaseModel):
    chlorine_level: float = Field(..., description="mg/L")
    nitrate: float = Field(..., description="mg/L")
    ammonia: float = Field(..., description="mg/L")
    fluoride: float = Field(..., description="mg/L")
    sulphate: float = Field(..., description="mg/L")
    iron: float = Field(..., description="mg/L")
    arsenic: float = Field(..., description="mg/L")


# ── Manual Input ─────────────────────────────────────────────────────
class ManualInput(BaseModel):
    local_ppl_health_data: str = Field(..., description="Free-text health observations")
    environmental_climate_data: str = Field(..., description="Climate/weather text")
    cfu_per_ml: float = Field(..., description="Microbial count (CFU/mL)")


# ── Combined Water Reading ────────────────────────────────────────────
class WaterReadingCreate(BaseModel):
    region: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    iot: IoTParameters
    rapid_test: RapidTestParameters
    manual_input: ManualInput


class WaterReadingResponse(WaterReadingCreate):
    id: str
    contamination_score: Optional[float] = None
    water_purity_score: Optional[float] = None
    outbreak_score: Optional[float] = None


# ── Feedback (Reinforcement Learning) ────────────────────────────────
class FeedbackCreate(BaseModel):
    reading_id: str
    actual_contamination: float
    actual_outbreak: bool
    validator_notes: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)
