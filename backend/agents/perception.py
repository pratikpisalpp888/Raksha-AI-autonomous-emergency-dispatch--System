"""
Agent 1: Perception — The First Responder's Eyes & Ears
Role: Receives the raw transcript and instantly extracts:
  - distress_score (0-100): How severe is the emergency?
  - keywords: Critical words detected (fire, knife, help, bleeding, etc.)
  - language: Detected language (hindi, english, hinglish, kannada)
  - emotion: Basic emotion classification (panic, fear, distress, calm, confused)
Uses: Gemini 2.5 Flash with structured JSON output
"""
import json
import logging
import re
from google import genai
from google.genai import types
from config import get_settings

logger = logging.getLogger(__name__)

settings = get_settings()
client = genai.Client(api_key=settings.GEMINI_API_KEY)

PERCEPTION_PROMPT = """
You are the Perception Agent of Raksha AI, an Indian Women's Emergency AI System.
Analyze the caller's transcript and extract structured emergency data.

Rules:
- distress_score: integer from 0 (calm) to 100 (life-threatening)
- keywords: list of critical emergency words you detected
- language: one of "hindi", "english", "hinglish", "kannada", "unknown"
  - "hinglish" = Roman-script Hindi mixed with English
  - "hindi" = Devanagari or pure spoken Hindi
- emotion: one of "panic", "fear", "distress", "calm", "confused"

IMPORTANT: You MUST respond ONLY with valid JSON. No extra text.

Example output:
{
  "distress_score": 87,
  "keywords": ["fire", "trapped", "help"],
  "language": "hinglish",
  "emotion": "panic"
}

Transcript to analyze:
"""


async def run_perception(transcript: str) -> dict:
    """
    Agent 1: Analyzes transcript and returns structured perception data.
    Fast and deterministic — uses gemini-2.5-flash for best quality.
    """
    try:
        prompt = PERCEPTION_PROMPT + f'"{transcript}"'

        import asyncio
        response = await asyncio.wait_for(
            client.aio.models.generate_content(
                model="gemini-2.0-flash-lite",
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.1,
                    response_mime_type="application/json",
                )
            ),
            timeout=4.0
        )

        raw = (response.text or "").strip()
        # Strip markdown fences if Gemini wraps the JSON
        raw = re.sub(r'^```json\s*', '', raw)
        raw = re.sub(r'^```\s*', '', raw)
        raw = re.sub(r'\s*```$', '', raw)
        result = json.loads(raw)

        # Enforce types safely
        parsed = {
            "distress_score": int(result.get("distress_score", 50)),
            "keywords": list(result.get("keywords", [])),
            "language": str(result.get("language", "unknown")),
            "emotion": str(result.get("emotion", "distress")),
        }
        logger.info(f"[Agent 1] Perception: distress={parsed['distress_score']}, "
                     f"lang={parsed['language']}, emotion={parsed['emotion']}")
        return parsed

    except Exception as e:
        logger.error(f"[Agent 1 - Perception] Error: {e}")
        # Safe fallback — don't crash the pipeline
        return {
            "distress_score": 60,
            "keywords": [],
            "language": "hindi",
            "emotion": "distress",
        }
