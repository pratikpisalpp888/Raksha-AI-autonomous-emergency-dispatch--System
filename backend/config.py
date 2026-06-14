from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    # Core AI
    GEMINI_API_KEY: str
    SARVAM_API_KEY: str


    # Twilio (Telephony)
    TWILIO_ACCOUNT_SID: str
    TWILIO_AUTH_TOKEN: str
    TWILIO_PHONE_NUMBER: str

    # Database
    DATABASE_URL: str
    SUPABASE_URL: str
    SUPABASE_ANON_KEY: str
    REDIS_URL: str = ""

    # Maps (Optional Fallback)
    GOOGLE_CLOUD_API_KEY: str = ""
    GOOGLE_MAPS_API_KEY: str = ""

    # App
    APP_ENV: str = "development"
    APP_PORT: int = 8000
    APP_BASE_URL: str = "http://localhost:3000"
    SECRET_KEY: str = "raksha_secret_1092_helpline"

    class Config:
        env_file = ".env"

@lru_cache()
def get_settings() -> Settings:
    return Settings()
