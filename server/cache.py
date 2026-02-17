import os
import json
import logging
from typing import Optional
import redis  # type: ignore
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
CACHE_TTL = int(os.getenv("CACHE_TTL", "60"))

# connect to Redis, if it's not running we just skip caching
try:
    redis_client = redis.from_url(REDIS_URL, decode_responses=True)
    redis_client.ping()
    REDIS_AVAILABLE = True
    logger.info("Redis connected successfully at %s", REDIS_URL)
except Exception as e:
    redis_client = None
    REDIS_AVAILABLE = False
    logger.warning("Redis not running, skipping cache: %s", e)


def get_cache(key: str) -> Optional[str]:
    if not REDIS_AVAILABLE or redis_client is None:
        return None
    try:
        return redis_client.get(key)
    except Exception as e:
        logger.warning("Redis GET error: %s", e)
        return None


def set_cache(key: str, value: str, ttl: int = CACHE_TTL) -> None:
    if not REDIS_AVAILABLE or redis_client is None:
        return
    try:
        redis_client.setex(key, ttl, value)
    except Exception as e:
        logger.warning("Redis SET error: %s", e)


def invalidate_cache(pattern: str = "products:*") -> None:
    if not REDIS_AVAILABLE or redis_client is None:
        return
    try:
        keys = redis_client.keys(pattern)
        if keys:
            redis_client.delete(*keys)
            logger.info("Cache invalidated: %d keys matching '%s'", len(keys), pattern)
    except Exception as e:
        logger.warning("Redis INVALIDATE error: %s", e)
