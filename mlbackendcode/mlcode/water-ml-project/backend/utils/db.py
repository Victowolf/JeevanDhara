from motor.motor_asyncio import AsyncIOMotorClient
from backend.config.settings import settings
from loguru import logger

_client: AsyncIOMotorClient = None


async def connect_db():
    global _client
    _client = AsyncIOMotorClient(settings.MONGODB_URI)
    logger.info(f"Connected to MongoDB at {settings.MONGODB_URI}")


async def close_db():
    global _client
    if _client:
        _client.close()
        logger.info("MongoDB connection closed.")


def get_db():
    """Return the active database instance."""
    return _client[settings.MONGODB_DB]
