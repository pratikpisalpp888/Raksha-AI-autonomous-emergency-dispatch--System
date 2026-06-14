
import httpx
import re
import logging
from typing import Dict, Any

from config import get_settings

logger = logging.getLogger(__name__)

class LocationExtractor:
    KARNATAKA_AREAS = [
        "koramangala", "indiranagar", "jayanagar", "rajajinagar",
        "whitefield", "electronic city", "hebbal", "yelahanka",
        "marathahalli", "jp nagar", "banashankari", "btm layout",
        "hsr layout", "bellandur", "sarjapur", "domlur",
        "richmond town", "shivajinagar", "malleshwaram", "basavanagudi",
        "majestic", "yeshwanthpur", "peenya", "vijayanagar",
        "kengeri", "mysore road", "tumkur road", "hosur road",
        "mysore", "hubli", "dharwad", "mangalore", "belgaum",
        "gulbarga", "bellary", "bidar", "shimoga", "tumkur",
        "hassan", "mandya", "raichur", "koppal", "gadag",
        "udupi", "chikmagalur", "kodagu", "coorg"
    ]
    
    LANDMARK_KEYWORDS = [
        "near", "paas", "paas mein", "samne", "peeche", "opposite",
        "next to", "ke paas", "halli", "gudi", "alli", "bagilu", "munde"
    ]

    def __init__(self):
        settings = get_settings()
        self.nlp = None
        self.cache = {}

    def extract_from_text(self, text: str) -> Dict[str, Any]:
        found_locations = []
        raw_mentions = []
        

        patterns = [
            r"(.+?)\s+mein hoon",
            r"(.+?)\s+ke paas",
            r"(.+?)\s+block",
            r"(.+?)\s+road",
            r"(.+?)\s+main road",
            r"(.+?)\s+alli idini",
            r"(.+?)\s+hatra"
        ]
        text_lower = text.lower()
        for p in patterns:
            matches = re.findall(p, text_lower)
            for m in matches:
                cleaned = m.split()[-1] if len(m.split()) > 3 else m
                raw_mentions.append(cleaned)
                found_locations.append(cleaned)

        best_guess = ""
        for area in self.KARNATAKA_AREAS:
            if area in text_lower:
                raw_mentions.append(area)
                found_locations.append(area)
                best_guess = area
                
        if not best_guess and found_locations:
            best_guess = found_locations[0]

        found = len(found_locations) > 0
        return {
            "found": found,
            "raw_mentions": list(set(raw_mentions)),
            "best_guess": best_guess,
            "all_locations": list(set(found_locations)),
            "location_type": "area" if best_guess in self.KARNATAKA_AREAS else "unknown",
            "confidence": 0.8 if best_guess in self.KARNATAKA_AREAS else 0.4 if found else 0.0
        }

    async def geocode_location(self, location_text: str, city: str = "Bangalore") -> Dict[str, Any]:
        # User requested to switch directly to OpenStreetMap to avoid Google Maps errors
        return await self._geocode_osm(location_text, city)

    async def _geocode_osm(self, location_text: str, city: str) -> Dict[str, Any]:
        # Build query: "location, city, India" — no hardcoded state
        parts = [location_text]
        if city and city.lower() != location_text.lower():
            parts.append(city)
        parts.append("India")
        query = ", ".join(parts)
        
        if query in self.cache:
            return self.cache[query]
            
        try:
            headers = {"User-Agent": "RakshaAI/1.0"}
            params = {"q": query, "format": "json", "limit": 1, "countrycodes": "in"}
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get("https://nominatim.openstreetmap.org/search", params=params, headers=headers)
                if resp.status_code == 200:
                    data = resp.json()
                    if data:
                        result = {
                            "success": True,
                            "lat": float(data[0]["lat"]),
                            "lng": float(data[0]["lon"]),
                            "formatted_address": data[0]["display_name"],
                            "place_id": data[0]["place_id"],
                            "accuracy": "OSM",
                            "error": None
                        }
                        self.cache[query] = result
                        logger.info(f"[Geocode] '{query}' → {result['lat']},{result['lng']}")
                        return result
            logger.warning(f"[Geocode] No results for: {query}")
            return {"success": False, "error": "OSM no results"}
        except Exception as e:
            logger.error(f"OSM fallback failed: {e}")
            return {"success": False, "error": str(e)}

    async def process_location(self, transcript: str) -> Dict[str, Any]:
        extracted = self.extract_from_text(transcript)
        result = {"extracted": extracted, "geocoded": None}
        if extracted["found"] and extracted["best_guess"]:
            geo = await self.geocode_location(extracted["best_guess"])
            result["geocoded"] = geo
        return result
