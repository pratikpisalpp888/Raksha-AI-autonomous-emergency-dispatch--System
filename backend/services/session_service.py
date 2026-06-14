import json
import redis
import logging
from config import get_settings

logger = logging.getLogger(__name__)

class SessionService:
    def __init__(self):
        settings = get_settings()
        self.fallback_storage = {}
        try:
            self.redis_client = redis.Redis.from_url(settings.REDIS_URL, decode_responses=True)
            self.redis_client.ping()
            self.use_redis = True
        except Exception as e:
            logger.warning(f"Redis connection failed: {e}. Using in-memory fallback.")
            self.use_redis = False

    def store_session(self, call_sid: str, data: dict, expire: int = 3600):
        if self.use_redis:
            try:
                self.redis_client.setex(f"session:{call_sid}", expire, json.dumps(data))
                return
            except Exception as e:
                logger.warning(f"Redis store failed: {e}. Falling back to in-memory.")
                self.use_redis = False
        
        self.fallback_storage[f"session:{call_sid}"] = data

    def get_session(self, call_sid: str) -> dict:
        if self.use_redis:
            try:
                data = self.redis_client.get(f"session:{call_sid}")
                if data:
                    return json.loads(data)
                return None
            except Exception as e:
                logger.warning(f"Redis get failed: {e}. Falling back to in-memory.")
                self.use_redis = False

        return self.fallback_storage.get(f"session:{call_sid}")

    def delete_session(self, call_sid: str):
        if self.use_redis:
            try:
                self.redis_client.delete(f"session:{call_sid}")
                return
            except Exception as e:
                pass
        
        if f"session:{call_sid}" in self.fallback_storage:
            del self.fallback_storage[f"session:{call_sid}"]
