from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from backend.utils.db import connect_db, close_db
from backend.utils.logger import setup_logger
from backend.api.routes_data import router as data_router
from backend.api.routes_prediction import router as prediction_router
from backend.api.routes_report import router as report_router
from backend.config.settings import settings

logger = setup_logger()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting Water Quality ML API...")
    await connect_db()
    yield
    # Shutdown
    logger.info("Shutting down...")
    await close_db()


app = FastAPI(
    title="Water Quality ML API",
    description=(
        "End-to-end ML pipeline for water quality monitoring. "
        "Combines IoT sensors, rapid test kits, NLP on health/climate text, "
        "Tree-Based Meta Learner, RNN outbreak forecasting, and LLM report generation."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(data_router)
app.include_router(prediction_router)
app.include_router(report_router)


@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "app": "Water Quality ML API", "version": "1.0.0"}


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=settings.APP_PORT, reload=True)
