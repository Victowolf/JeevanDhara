from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class HistoricHealthRecord(BaseModel):
    region: str
    date: datetime
    reported_cases: int = Field(..., ge=0)
    hospitalized: int = Field(default=0, ge=0)
    water_related: bool = False
    notes: Optional[str] = None


class RegionReport(BaseModel):
    region: str
    generated_at: datetime = Field(default_factory=datetime.utcnow)
    contamination_score: float
    risk_level: str          # LOW / MEDIUM / HIGH / CRITICAL
    outbreak_probability: float
    recommended_actions: List[str]
    feature_importances: Optional[dict] = None
    raw_llm_report: Optional[str] = None
