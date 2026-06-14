"""
Agent 3: Reasoning — The Core Decision Engine
Role: The core decision engine. Takes the combined outputs of Agent 1 (Perception)
and Agent 2 (Context) and generates the final structured action plan.

Output:
  - priority: CRITICAL / HIGH / MEDIUM / LOW
  - action_plan: Exact instruction for the dispatcher/bot
  - confidence_score: 0.0 to 1.0 (THIS drives the Autonomy Gates in Agent 4)
  - reasoning: Human-readable explanation of the decision
  - response_text: What the AI should say back to the caller (initial fallback)
  - verification_message: Dynamic message to confirm the details.
  - response_after_confirm: Message to say once caller confirms.
  - response_if_deny: Message to say if caller denies.
  - safety_tip: Ending safety tip.
  - response_language: Language to respond in (matches caller's language)

Uses: Gemini 2.5 Flash with strict JSON output
"""
import json
import logging
import re
from typing import Optional
from google import genai
from google.genai import types

from config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()
client = genai.Client(api_key=settings.GEMINI_API_KEY)

REASONING_PROMPT = """
You are the Reasoning Agent of Raksha AI, India's autonomous women's emergency AI system.
You receive structured data from two previous agents and must make a final decision.

Your job:
1. Determine priority level
2. Write the exact action plan for the dispatcher
3. Assign a confidence score (how certain you are of the situation)
4. Generate the exact voice scripts for the AI bot to speak in the caller's language.

Priority Rules:
- CRITICAL: Active violence, weapon, abduction, life-threatening injury (confidence likely > 0.80)
- HIGH: Clear distress, confirmed location, multiple risk factors
- MEDIUM: Distress detected but unclear situation or location
- LOW: Possible prank, calm caller, no risk factors

Confidence Score Rules:
- > 0.90 → Full Autonomy (dispatch immediately)
- 0.60 to 0.90 → Ask clarifying question to caller
- < 0.60 → Alert human supervisor immediately

Response Language Rules:
- If language is "hindi" or "hinglish" → respond in Hindi (Devanagari script for TTS)
- If language is "kannada" → respond in Kannada script
- If language is "english" → respond in English
- Default to Hindi for unknown languages

Script Rules (Crucial for Voice Flow):
- `verification_message`: Use this to confirm what you heard. End with asking them to say Yes or No. You can use "[CASE_ID]" which will be replaced later. e.g., "Mera samajh mein aaya ki aapko Andheri mein madad chahiye. Kya yeh sahi hai? Haan ya na kahein. Aapka case ID hai [CASE_ID]."
- `response_after_confirm`: What to say when they confirm. e.g. "Shukriya. Police aapke paas Andheri bhej di gayi hai."
- `response_if_deny`: What to say if they say No. e.g. "Maaf kijiye. Kripya dobara bataiye ki kya hua aur aap kahan hain."
- `safety_tip`: A short safety tip to end the call. e.g. "Kripya surakshit rahein aur kisi anjaan ko andar na aane dein."

IMPORTANT: You MUST respond ONLY with valid JSON. No extra text, no markdown.

Required JSON Output Schema:
{
  "priority": "HIGH",
  "action_plan": "Dispatch police immediately to Sector 5 Metro.",
  "confidence_score": 0.95,
  "reasoning": "Caller is being actively followed, high distress.",
  "response_text": "Aap ghabrayein nahi. Maine police dispatch kar di hai. Phone mat kaatiye.",
  "verification_message": "Aapne bataya ki aap Sector 5 Metro ke paas hain aur madad chahiye. Kya yeh sahi hai? Haan ya na kahein. Aapka case ID hai [CASE_ID].",
  "response_after_confirm": "Shukriya. Police Sector 5 Metro bhej di gayi hai.",
  "response_if_deny": "Maaf kijiye. Kripya apna address dobara bataiye.",
  "safety_tip": "Raksha AI aapke saath hai. Kripya surakshit sthan par rahein.",
  "response_language": "hindi"
}
"""

async def run_reasoning(perception_result: dict, context_result: dict, current_transcript: str, call_history: Optional[list] = None) -> dict:
    """
    Agent 3: Evaluates outputs from Agent 1 & Agent 2, plus the call history, to generate the final action plan and response.
    Returns a dictionary matching the structured schema.
    """
    try:
        # Format the call history to give Gemini context of previous turns
        history_text = "No previous history (First turn)."
        if call_history and len(call_history) > 0:
            history_text = ""
            for turn in call_history:
                history_text += f"[{turn['role'].upper()}]: {turn['content']}\n"
        
        prompt = f"""
{REASONING_PROMPT}

=== CONVERSATION HISTORY ===
{history_text}

=== NEW INPUT DATA ===
Current Transcript: "{current_transcript}"

--- AGENT 1 (PERCEPTION) ---
Distress Score: {perception_result.get('distress_score')}/100
Emotion: {perception_result.get('emotion')}
Language: {perception_result.get('language')}
Keywords: {', '.join(perception_result.get('keywords', []))}

--- AGENT 2 (CONTEXT) ---
Location Raw: {context_result.get('location_text')}
Geocoded Area: {context_result.get('display_name')}
Nearest Police/Hospital: {context_result.get('nearest_resource')}
Risk Factors: {', '.join(context_result.get('risk_factors', []))}

Analyze the situation considering the ENTIRE conversation history and the new input. Return valid JSON only.
"""

        import asyncio
        response = await asyncio.wait_for(
            client.aio.models.generate_content(
                model="gemini-2.0-flash-lite",
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.2,
                    response_mime_type="application/json",
                )
            ),
            timeout=4.0
        )

        raw = (response.text or "").strip()
        raw = re.sub(r'^```json\s*', '', raw)
        raw = re.sub(r'^```\s*', '', raw)
        raw = re.sub(r'\s*```$', '', raw)
        result = json.loads(raw)

        # Validate and enforce types
        confidence = float(result.get("confidence_score", 0.5))
        confidence = max(0.0, min(1.0, confidence))  # Clamp to 0-1

        lang = str(result.get("response_language", "hindi"))
        
        # Fallback values if missing
        verify_msg = result.get("verification_message")
        if not verify_msg:
            if "english" in lang:
                verify_msg = "I understand you need help. Is this correct? Say Yes or No. Your Case ID is [CASE_ID]."
            else:
                verify_msg = "Mujhe samajh aaya ki aapko madad chahiye. Kya yeh sahi hai? Haan ya na kahein. Aapka Case ID hai [CASE_ID]."
                
        after_conf = result.get("response_after_confirm")
        if not after_conf:
            after_conf = "Thank you. Help is on the way." if "english" in lang else "Shukriya. Police bhej di gayi hai."

        if_deny = result.get("response_if_deny")
        if not if_deny:
            if_deny = "I'm sorry. Please tell me again what happened." if "english" in lang else "Maaf kijiye. Kripya dobara bataiye."

        safety = result.get("safety_tip")
        if not safety:
            safety = "Please stay safe." if "english" in lang else "Kripya surakshit rahein."

        parsed = {
            "priority": str(result.get("priority", "MEDIUM")).upper(),
            "action_plan": str(result.get("action_plan", "Investigate caller situation.")),
            "confidence_score": confidence,
            "reasoning": str(result.get("reasoning", "No reasoning provided.")),
            "response_text": str(result.get("response_text", "Aapki madad ki ja rahi hai. Shant rahiye.")),
            "verification_message": verify_msg,
            "response_after_confirm": after_conf,
            "response_if_deny": if_deny,
            "safety_tip": safety,
            "response_language": lang,
        }
        logger.info(f"[Agent 3] Reasoning: confidence={confidence}, priority={parsed['priority']}")
        return parsed

    except Exception as e:
        logger.error(f"[Agent 3 - Reasoning] Error: {e}")
        # Fail-safe: return LOW confidence to trigger human escalation
        return {
            "priority": "MEDIUM",
            "action_plan": "AI reasoning failed. Human review required immediately.",
            "confidence_score": 0.30,  # Deliberately below 0.60 to trigger escalation
            "reasoning": f"Reasoning agent encountered an error: {str(e)}",
            "response_text": "Aapki call connect ho rahi hai. Ek minute.",
            "verification_message": "Kripya dobara bataiye.",
            "response_after_confirm": "Shukriya.",
            "response_if_deny": "Kripya dobara bataiye.",
            "safety_tip": "Surakshit rahein.",
            "response_language": "hindi",
        }
