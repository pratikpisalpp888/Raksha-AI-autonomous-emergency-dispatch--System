import os
import tempfile
import logging
import asyncio
import httpx
import time
from typing import Dict, Any, Optional
from services.sarvam_service import sarvam_service

from config import get_settings
from .language_utils import normalize_language_code

# Custom Exceptions
class AudioTooShortError(Exception): pass
class AudioTooLargeError(Exception): pass
class TranscriptionFailedError(Exception): pass
class EmotionDetectionFailedError(Exception): pass

logger = logging.getLogger(__name__)

class SpeechProcessor:
    def __init__(self):
        settings = get_settings()
        pass
        
        self.supported_languages = ["hi", "kn", "en", "te", "ta", "mr", "gu", "bn"]
        self.language_mapping = {
            "hi": "hindi", "kn": "kannada", "en": "english", 
            "te": "telugu", "ta": "tamil", "mr": "marathi",
            "gu": "gujarati", "bn": "bengali"
        }

    def validate_audio(self, audio_bytes: bytes) -> Dict[str, Any]:
        size = len(audio_bytes)
        if size < 1000:
            return {"valid": False, "reason": "Audio too short (less than 1KB)"}
        if size > 25 * 1024 * 1024:
            return {"valid": False, "reason": "Audio too large (exceeds 25MB)"}
        return {"valid": True, "reason": "Valid audio"}

    async def transcribe_audio(self, audio_bytes: bytes, hint_language: Optional[str] = None) -> Dict[str, Any]:
        try:
            # Use Sarvam STT service for transcription
            transcript = await sarvam_service.transcribe_audio(audio_bytes)
            if not transcript:
                return {
                    "success": False,
                    "text": "",
                    "language_code": "en",
                    "language_name": "english",
                    "confidence": 0.0,
                    "duration_seconds": 0.0,
                    "error": "Sarvam STT failed"
                }
            # Sarvam returns English text; assume language based on detection elsewhere
            lang_code = "en"
            lang_name = self.language_mapping.get(lang_code, "english")
            logger.info(f"[Sarvam STT] Transcribed audio: {transcript[:50]}...")
            return {
                "success": True,
                "text": transcript,
                "language_code": lang_code,
                "language_name": lang_name,
                "confidence": 0.95,
                "duration_seconds": 0.0,
                "error": None
            }

        except Exception as e:
            logger.error(f"Transcription failed: {str(e)}")
            return {
                "success": False,
                "text": "",
                "language_code": "en",
                "language_name": "english",
                "confidence": 0.0,
                "duration_seconds": 0.0,
                "error": str(e)
            }

    async def detect_emotion_from_audio(self, audio_bytes: bytes) -> Dict[str, Any]:
        return {
            "success": False,
            "error": "Hume API not configured"
        }
    async def detect_emotion_from_text(self, text: str) -> Dict[str, Any]:
        text_lower = text.lower()
        
        panic_keywords = [
            "bachao", "help me", "maar dega", "jan le ga", "please help",
            "bachao bachao", "death", "marne wala", "nahi bachungi",
            "hodeyuttare", "uttara", "please please"
        ]
        
        distressed_keywords = [
            "maar raha", "peet raha", "dara raha", "threat", "rona",
            "ro rahi", "dara", "bhay", "takleef", "dard", "beedubahudhu"
        ]
        
        concerned_keywords = [
            "problem", "samasya", "musibat", "pareshani", "need help",
            "madad", "help", "sahaaya", "complaint", "daraavna"
        ]

        panic_count = sum(1 for k in panic_keywords if k in text_lower)
        distress_count = sum(1 for k in distressed_keywords if k in text_lower)
        concerned_count = sum(1 for k in concerned_keywords if k in text_lower)

        if panic_count >= 2:
            emotion_level = "panic"
            urgency = 4
        elif panic_count >= 1 or distress_count >= 1:
            emotion_level = "distressed"
            urgency = 3
        elif concerned_count >= 1:
            emotion_level = "concerned"
            urgency = 2
        else:
            emotion_level = "calm"
            urgency = 1

        return {
            "success": True,
            "emotion_level": emotion_level,
            "emotion_score": 0.8 if urgency > 1 else 0.5,
            "urgency_level": urgency,
            "raw_emotions": {},
            "dominant_emotion": "TextBased",
            "error": None
        }

    async def process_call_audio(self, audio_bytes: bytes) -> Dict[str, Any]:
        start_time = time.time()
        
        val_res = self.validate_audio(audio_bytes)
        if not val_res["valid"]:
            return {"success": False, "errors": [val_res["reason"]]}

        transcribe_task = self.transcribe_audio(audio_bytes)
        emotion_task = self.detect_emotion_from_audio(audio_bytes)

        transcribe_res, emotion_res = await asyncio.gather(transcribe_task, emotion_task)

        emotion_source = "hume_ai"
        errors = []

        if not transcribe_res["success"]:
            errors.append(f"Transcription Error: {transcribe_res['error']}")
            
        if not emotion_res["success"]:
            errors.append(f"Hume AI Error: {emotion_res['error']}")
            emotion_res = await self.detect_emotion_from_text(transcribe_res["text"])
            emotion_source = "text_analysis"

        emotion = emotion_res["emotion_level"]
        if emotion == "panic":
            priority = "critical"
        elif emotion == "distressed":
            priority = "high"
        elif emotion == "concerned":
            priority = "medium"
        else:
            priority = "low"

        processing_time_ms = int((time.time() - start_time) * 1000)

        return {
            "success": transcribe_res["success"],
            "transcript": transcribe_res["text"],
            "language_code": transcribe_res["language_code"],
            "language_name": transcribe_res["language_name"],
            "transcription_confidence": transcribe_res["confidence"],
            "emotion_level": emotion_res["emotion_level"],
            "emotion_score": emotion_res["emotion_score"],
            "urgency_level": emotion_res["urgency_level"],
            "priority": priority,
            "processing_time_ms": processing_time_ms,
            "emotion_source": emotion_source,
            "errors": errors
        }
