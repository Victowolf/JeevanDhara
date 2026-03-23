from fastapi import APIRouter, HTTPException
from backend.services.report_service import ReportService
from backend.models.health_data import RegionReport
from loguru import logger

router = APIRouter(prefix="/report", tags=["Reports"])


@router.get("/{region}", response_model=RegionReport, summary="Generate region-wise final report")
async def generate_report(region: str):
    """
    Combines contamination score, risk level, outbreak probability,
    and recommended actions into a human-readable LLM-formatted report.
    """
    from backend.utils.db import get_db
    db = get_db()
    try:
        # Get latest scores
        latest = await db["water_readings"].find_one(
            {"region": region},
            sort=[("timestamp", -1)]
        )
        if not latest:
            raise HTTPException(status_code=404, detail=f"No data found for region: {region}")

        report_service = ReportService()
        report = await report_service.generate(region, latest)
        # Persist report
        await db["reports"].insert_one(report.model_dump())
        return report
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Report generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history/{region}", summary="Get historical reports for a region")
async def get_report_history(region: str, limit: int = 10):
    from backend.utils.db import get_db
    db = get_db()
    cursor = db["reports"].find({"region": region}).sort("generated_at", -1).limit(limit)
    docs = await cursor.to_list(length=limit)
    for d in docs:
        d["id"] = str(d.pop("_id"))
    return docs
