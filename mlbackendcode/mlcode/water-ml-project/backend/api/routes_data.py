from fastapi import APIRouter, HTTPException, Depends
from backend.models.water_reading import WaterReadingCreate, WaterReadingResponse, FeedbackCreate
from backend.services.data_service import DataService
from backend.services.prediction_service import PredictionService
from backend.utils.db import get_db
from loguru import logger
from datetime import datetime

router = APIRouter(prefix="/data", tags=["Data Ingestion"])


@router.post("/reading", response_model=WaterReadingResponse, summary="Submit a new water reading")
async def submit_reading(reading: WaterReadingCreate):
    """
    Accept IoT parameters, rapid test kit data, and manual inputs.
    Cleans/normalizes the data, saves to MongoDB, triggers prediction pipeline.
    """
    db = get_db()
    try:
        # 1. Clean & normalize
        data_service = DataService()
        cleaned = data_service.clean_and_normalize(reading)

        # 2. Run prediction pipeline
        prediction_service = PredictionService()
        result = await prediction_service.predict(cleaned)

        # 3. Save to DB
        doc = {
            **reading.model_dump(),
            **result,
            "created_at": datetime.utcnow(),
        }
        res = await db["water_readings"].insert_one(doc)
        doc["id"] = str(res.inserted_id)

        logger.info(f"Saved reading {doc['id']} for region {reading.region}")
        return WaterReadingResponse(**doc)

    except Exception as e:
        logger.error(f"Error submitting reading: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/feedback", summary="Submit manual validation feedback (triggers RL update)")
async def submit_feedback(feedback: FeedbackCreate):
    """
    Accept manual validation results for reinforcement learning retraining.
    """
    db = get_db()
    try:
        doc = feedback.model_dump()
        await db["feedback"].insert_one(doc)

        # Check if enough feedback has accumulated to retrain
        count = await db["feedback"].count_documents({})
        from backend.config.settings import settings
        if count >= settings.MIN_FEEDBACK_SAMPLES:
            # Trigger async RL update (fire and forget)
            from backend.services.prediction_service import PredictionService
            import asyncio
            asyncio.create_task(PredictionService().trigger_rl_update())
            return {"message": "Feedback saved. RL retraining triggered.", "total_feedback": count}

        return {"message": "Feedback saved.", "total_feedback": count}

    except Exception as e:
        logger.error(f"Error saving feedback: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/readings/{region}", summary="Get historical readings for a region")
async def get_readings(region: str, limit: int = 100):
    db = get_db()
    cursor = db["water_readings"].find({"region": region}).sort("timestamp", -1).limit(limit)
    docs = await cursor.to_list(length=limit)
    for d in docs:
        d["id"] = str(d.pop("_id"))
    return docs
