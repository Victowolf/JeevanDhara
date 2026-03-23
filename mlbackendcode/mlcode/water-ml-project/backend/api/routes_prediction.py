from fastapi import APIRouter, HTTPException
from backend.models.water_reading import WaterReadingCreate
from backend.services.prediction_service import PredictionService
from backend.services.data_service import DataService
from loguru import logger

router = APIRouter(prefix="/predict", tags=["Prediction"])


@router.post("/contamination", summary="Get contamination & purity scores")
async def predict_contamination(reading: WaterReadingCreate):
    """
    Runs the full ML pipeline:
    NLP → Tree-Based Meta Learner → Contamination Score + Water Purity Score
    """
    try:
        data_service = DataService()
        cleaned = data_service.clean_and_normalize(reading)
        prediction_service = PredictionService()
        result = await prediction_service.predict(cleaned)
        return result
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/outbreak/{region}", summary="Get outbreak probability for a region")
async def predict_outbreak(region: str):
    """
    Uses RNN (GRU/LSTM) on historic data to forecast outbreak probability.
    """
    from backend.utils.db import get_db
    db = get_db()
    try:
        # Fetch recent sequence for the region
        cursor = db["water_readings"].find({"region": region}).sort("timestamp", -1).limit(30)
        docs = await cursor.to_list(length=30)
        if len(docs) < 5:
            raise HTTPException(status_code=400, detail="Not enough historic data for this region.")

        prediction_service = PredictionService()
        outbreak_score = await prediction_service.predict_outbreak(region, docs)
        return {"region": region, "outbreak_probability": outbreak_score}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Outbreak prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/feature-importance/{reading_id}", summary="Get feature importance for a reading")
async def get_feature_importance(reading_id: str):
    """
    Returns SHAP-based feature importances for a specific reading.
    """
    from backend.utils.db import get_db
    from bson import ObjectId
    db = get_db()
    try:
        doc = await db["water_readings"].find_one({"_id": ObjectId(reading_id)})
        if not doc:
            raise HTTPException(status_code=404, detail="Reading not found")
        from ml.data_pipeline.feature_importance import FeatureImportanceAnalyzer
        analyzer = FeatureImportanceAnalyzer()
        importances = analyzer.explain(doc)
        return {"reading_id": reading_id, "feature_importances": importances}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
