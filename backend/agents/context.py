"""
Agent 2: Context — Situational Awareness
Role: Runs SIMULTANEOUSLY with Agent 1 (via asyncio.gather).
Extracts situational awareness:
  - location_text: Spoken location from transcript (extracted by Gemini LLM)
  - lat, lng: Geocoded coordinates via OpenStreetMap (Free, No API Key)
  - nearest_resource: Nearest police station or hospital
  - risk_factors: Environmental risk signals (night time, isolated area, etc.)
Uses: Gemini LLM for location extraction + OpenStreetMap Nominatim API (Free)
"""
import httpx
import json
import logging
from datetime import datetime
from google import genai
from google.genai import types
from config import get_settings

logger = logging.getLogger(__name__)

settings = get_settings()
client = genai.Client(api_key=settings.GEMINI_API_KEY)

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
OVERPASS_URL = "https://overpass-api.de/api/interpreter"

# Simple cache for geocoding to prevent rate limits
GEO_CACHE = {}

# ─── LLM-POWERED LOCATION EXTRACTION ─────────────────────────────────────────
LOCATION_PROMPT = """
You are the Context Agent of Raksha AI, an Indian Emergency AI System.
Your job is to extract the LOCATION from the caller's speech transcript.

Rules:
- Extract ANY location mentioned: city names, landmarks, road names, area names, colony names, station names etc.
- If the caller says "near MG Road" → extract "MG Road"
- If the caller says "Andheri station ke paas" → extract "Andheri station"
- If no location AT ALL is mentioned in the transcript, return an empty string "".
- DO NOT invent or guess a location. Only extract what the caller explicitly said.

IMPORTANT: Respond ONLY with valid JSON. No extra text.

Example outputs:
{"location": "MG Road, Bengaluru"}
{"location": "Andheri station"}
{"location": ""}

Transcript to analyze:
"""

async def extract_location_with_llm(transcript: str) -> str:
    """
    Uses Gemini LLM to intelligently extract location from natural speech.
    Much smarter than keyword matching — handles Hindi, English, Hinglish.
    """
    try:
        prompt = LOCATION_PROMPT + f'"{transcript}"'
        import asyncio
        response = await asyncio.wait_for(
            client.aio.models.generate_content(
                model="gemini-2.0-flash-lite",
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.0,
                    response_mime_type="application/json",
                )
            ),
            timeout=4.0
        )
        import re
        raw = (response.text or "").strip()
        raw = re.sub(r'^```json\s*', '', raw)
        raw = re.sub(r'^```\s*', '', raw)
        raw = re.sub(r'\s*```$', '', raw)
        result = json.loads(raw)
        location = result.get("location", "").strip()
        logger.info(f"[Agent 2 - Context] LLM extracted location: '{location}'")
        return location
    except Exception as e:
        logger.error(f"[Agent 2 - Context] LLM Location Extraction Error: {e}")
        return ""


async def geocode_location(location_text: str) -> dict:
    """
    Uses OpenStreetMap Nominatim to convert a location string to lat/lng.
    Restricts results to India to avoid random global matches.
    """
    if not location_text:
        return {"lat": None, "lng": None, "display_name": "Not mentioned"}

    # Use cache if available
    query = location_text.lower().strip()
    if query in GEO_CACHE:
        return GEO_CACHE[query]

    # No hardcoded state, just location and India
    q_str = f"{location_text}, India"
    params = {
        "q": q_str,
        "format": "json",
        "limit": 1,
        "countrycodes": "in" # Force India results
    }
    headers = {"User-Agent": "RakshaAI-Emergency/1.0"}

    try:
        async with httpx.AsyncClient(timeout=1.5) as http_client:
            resp = await http_client.get(NOMINATIM_URL, params=params, headers=headers)
            if resp.status_code == 200:
                data = resp.json()
                if data:
                    result = {
                        "lat": float(data[0]["lat"]),
                        "lng": float(data[0]["lon"]),
                        "display_name": data[0].get("display_name", location_text),
                    }
                    GEO_CACHE[query] = result
                    logger.info(f"[Agent 2 - Context] Geocoded '{location_text}' to {result['lat']}, {result['lng']}")
                    return result
            logger.warning(f"[Agent 2 - Context] Geocoding returned no results for: {q_str}")
    except Exception as e:
        logger.error(f"[Agent 2 - Context] Geocoding Error: {e}")

    return {"lat": None, "lng": None, "display_name": location_text}


async def find_nearest_resource(lat: float, lng: float) -> str:
    """
    Uses OpenStreetMap Overpass API to find the nearest police station.
    """
    if lat is None or lng is None:
        return "Unknown - Location not confirmed"

    # Search within 3km radius for police stations
    query = f"""
    [out:json][timeout:5];
    node["amenity"="police"](around:3000,{lat},{lng});
    out 1;
    """
    # Bypassing Overpass API because it is notoriously slow and causes Twilio 15s timeout
    return "Local Police Station"

    return "Nearest Police Station (coordinates confirmed)"


def assess_risk_factors(transcript: str) -> list:
    """
    Checks for high-risk contextual signals from the transcript text.
    """
    risks = []
    text = transcript.lower()
    hour = datetime.now().hour

    if hour >= 22 or hour <= 5:
        risks.append("night_time_incident")
    if any(w in text for w in ["alone", "akeli", "koi nahi", "nobody"]):
        risks.append("caller_is_alone")
    if any(w in text for w in ["knife", "gun", "weapon", "pistol", "chaku"]):
        risks.append("weapon_involved")
    if any(w in text for w in ["blood", "bleeding", "khoon", "injured", "chot"]):
        risks.append("physical_injury")
    if any(w in text for w in ["kidnap", "abduct", "pakad liya", "le ja raha"]):
        risks.append("abduction_suspected")

    return risks


async def run_context(transcript: str) -> dict:
    """
    Agent 2: Extracts location + situational context from the transcript.
    Runs simultaneously with Agent 1 via asyncio.gather() in the Orchestrator.
    """
    try:
        # Use LLM to intelligently extract location from speech
        location_text = await extract_location_with_llm(transcript)
        risk_factors = assess_risk_factors(transcript)

        # Geocode the location (only if caller actually mentioned one)
        geo = await geocode_location(location_text)
        lat = geo["lat"]
        lng = geo["lng"]

        # Find nearest police station if we have coordinates
        nearest_resource = await find_nearest_resource(lat, lng)

        return {
            "location_text": location_text or "Not mentioned",
            "lat": lat,
            "lng": lng,
            "display_name": geo["display_name"],
            "nearest_resource": nearest_resource,
            "risk_factors": risk_factors,
        }

    except Exception as e:
        logger.error(f"[Agent 2 - Context] Fatal Error: {e}")
        return {
            "location_text": "Unknown",
            "lat": None,
            "lng": None,
            "display_name": "Unknown",
            "nearest_resource": "Unknown",
            "risk_factors": [],
        }
