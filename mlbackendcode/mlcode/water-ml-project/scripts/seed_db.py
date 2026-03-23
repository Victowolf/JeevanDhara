"""
Seed the database with sample water readings.

Usage:
    python scripts/seed_db.py
"""
import asyncio
import random
from datetime import datetime, timedelta
from motor.motor_asyncio import AsyncIOMotorClient
from backend.config.settings import settings


REGIONS = ["Mumbai-North", "Mumbai-South", "Pune", "Nagpur", "Nashik"]


def random_reading(region: str, days_ago: int = 0):
    ts = datetime.utcnow() - timedelta(days=days_ago)
    return {
        "region": region,
        "timestamp": ts,
        "turbidity":       round(random.uniform(0.5, 20), 2),
        "tds":             round(random.uniform(100, 800), 1),
        "ph":              round(random.uniform(6.0, 9.0), 2),
        "temperature":     round(random.uniform(20, 35), 1),
        "hardness":        round(random.uniform(50, 400), 1),
        "chlorine_level":  round(random.uniform(0.1, 3.0), 2),
        "nitrate":         round(random.uniform(0, 60), 2),
        "ammonia":         round(random.uniform(0, 2.0), 3),
        "fluoride":        round(random.uniform(0, 2.0), 2),
        "sulphate":        round(random.uniform(10, 450), 1),
        "iron":            round(random.uniform(0, 0.5), 3),
        "arsenic":         round(random.uniform(0, 0.02), 4),
        "cfu_per_ml":      round(random.uniform(0, 500), 1),
        "health_text":     random.choice([
            "No unusual illness reported in the area.",
            "Several cases of diarrhea reported near the river.",
            "Cholera outbreak suspected in the eastern ward.",
            "Minor stomach complaints from 3 households.",
        ]),
        "climate_text":    random.choice([
            "Clear weather, no rainfall in past 7 days.",
            "Heavy rainfall caused flooding in low-lying areas.",
            "Drought conditions persist, water levels low.",
            "Moderate rainfall, no flooding observed.",
        ]),
        "contamination_score": round(random.uniform(0.1, 0.9), 3),
        "water_purity_score":  round(random.uniform(0.1, 0.9), 3),
        "outbreak_score":      round(random.uniform(0.0, 0.7), 3),
        "created_at": ts,
    }


async def seed():
    client = AsyncIOMotorClient(settings.MONGODB_URI)
    db = client[settings.MONGODB_DB]
    docs = []
    for region in REGIONS:
        for day in range(60):          # 60 days of history per region
            docs.append(random_reading(region, days_ago=day))
    result = await db["water_readings"].insert_many(docs)
    print(f"Inserted {len(result.inserted_ids)} sample readings.")
    client.close()


if __name__ == "__main__":
    asyncio.run(seed())
