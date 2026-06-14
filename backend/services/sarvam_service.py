import base64
import hashlib
import httpx
import logging
import os
import re
from typing import Optional

from config import get_settings

logger = logging.getLogger(__name__)

# In-memory audio cache to avoid re-generating the same phrases
_audio_cache: dict[str, bytes] = {}

def _clean_tts_text(text: str) -> str:
    """Strip markdown, emojis, and unsupported characters from TTS input."""
    # Remove emojis and non-printable unicode blocks
    text = re.sub(r'[^\w\s\u0900-\u097F\u0C80-\u0CFF.,?!।\-]', '', text)
    # Remove markdown bold/italic
    text = text.replace("*", "").replace("_", "").replace("#", "")
    # Remove placeholder tokens that were never substituted
    text = re.sub(r'\[CASE_ID\]', '', text)
    text = re.sub(r'\[.*?\]', '', text)
    return text.strip()

class SarvamService:
    # Best voices for bulbul:v3 — natural, clear Indian accents
    FEMALE_VOICE = "ritu"   # Most natural Indian female voice
    MALE_VOICE   = "rahul"  # Clear Indian male voice

    def __init__(self):
        self.settings = get_settings()
        self.api_key = self.settings.SARVAM_API_KEY
        self.tts_url = "https://api.sarvam.ai/text-to-speech"
        self.stt_url = "https://api.sarvam.ai/speech-to-text"
        self.headers = {
            "api-subscription-key": self.api_key,
        }

    async def transcribe_audio(self, audio_bytes: bytes, language: str = "hi-IN") -> str:
        """
        Sends raw audio bytes to Sarvam AI for Speech-to-Text.
        """
        if not audio_bytes:
            return ""

        files = {"file": ("audio.wav", audio_bytes, "audio/wav")}
        data  = {"model": "saaras:v2"}

        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                response = await client.post(self.stt_url, headers=self.headers, files=files, data=data)
            if response.status_code == 200:
                transcript = response.json().get("transcript", "")
                logger.info(f"[Sarvam STT] Transcribed: {transcript[:80]}")
                return transcript
            else:
                logger.error(f"[Sarvam STT] Error {response.status_code}: {response.text}")
                return ""
        except Exception as e:
            logger.error(f"[Sarvam STT] Exception: {e}")
            return ""

    async def generate_speech(
        self,
        text: str,
        language_code: str = "hi-IN",
        speaker: Optional[str] = None,
        gender: str = "female",
        use_cache: bool = True,
    ) -> Optional[bytes]:
        """
        Convert text to speech using Sarvam bulbul:v3.
        Caches audio in-memory to avoid redundant API calls.
        """
        if not text:
            return None

        # Clean the text first
        text = _clean_tts_text(text)
        if not text:
            return None

        # Choose voice
        if speaker is None:
            speaker = self.FEMALE_VOICE if gender == "female" else self.MALE_VOICE

        # Cache key
        cache_key = hashlib.md5(f"{text}|{language_code}|{speaker}".encode()).hexdigest()
        if use_cache and cache_key in _audio_cache:
            logger.info(f"[Sarvam TTS] Cache HIT for '{text[:30]}...'")
            return _audio_cache[cache_key]

        payload = {
            "inputs": [text],
            "target_language_code": language_code,
            "speaker": speaker,
            "pace": 1.0,
            "speech_sample_rate": 8000,
            "enable_preprocessing": True,
            "model": "bulbul:v3",
        }

        try:
            headers = {**self.headers, "Content-Type": "application/json"}
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.post(self.tts_url, json=payload, headers=headers)

            if response.status_code == 200:
                audios = response.json().get("audios", [])
                if audios:
                    audio_bytes = base64.b64decode(audios[0])
                    if use_cache:
                        _audio_cache[cache_key] = audio_bytes
                    logger.info(f"[Sarvam TTS] Generated ({speaker}) for '{text[:40]}...'")
                    return audio_bytes
                logger.error("[Sarvam TTS] Empty audio array in response")
                return None
            else:
                logger.error(f"[Sarvam TTS] Error {response.status_code}: {response.text}")
                return None
        except Exception as e:
            logger.error(f"[Sarvam TTS] Exception: {e}")
            return None

    async def warmup(self):
        """
        Pre-generate and cache the static greeting audio at server startup
        so the very first caller hears it instantly without any delay.
        """
        phrases = [
            ("नमस्ते, राक्षा AI 1092 हेल्पलाइन। बताइए, क्या हुआ?", "hi-IN", "female"),
            ("Hello, Raksha AI 1092 Helpline. Please tell me your emergency.", "en-IN", "female"),
            ("ನಮಸ್ಕಾರ, ರಕ್ಷಾ AI 1092 ಹೆಲ್ಪ್‌ಲೈನ್. ದಯವಿಟ್ಟು ಹೇಳಿ, ಏನು ಆಯಿತು?", "kn-IN", "female"),
        ]
        for text, lang, gender in phrases:
            audio = await self.generate_speech(text, lang, gender=gender, use_cache=True)
            if audio:
                logger.info(f"[Sarvam TTS] Warmup cached: {text[:40]}...")
            else:
                logger.warning(f"[Sarvam TTS] Warmup FAILED for: {text[:40]}...")

sarvam_service = SarvamService()
