"""
Agent 4: Orchestrator — The Traffic Cop & Gatekeeper
Role: The entry point of the entire 4-Agent pipeline.

Step 1: Receives transcript from the webhook
Step 2: Fires Agent 1 (Perception) + Agent 2 (Context) SIMULTANEOUSLY
Step 3: Passes combined results to Agent 3 (Reasoning)
Step 4: Reads confidence_score and applies the 3-tier Confidence-Gated Logic:
    > 0.90  → GREEN ZONE: Full Autonomy (auto-dispatch)
    0.60–0.90 → YELLOW ZONE: Ask caller a clarifying question
    < 0.60  → RED ZONE: Escalate to human supervisor immediately

Step 5: Broadcasts real-time event to React Dashboard via WebSocket
Step 6: Returns full payload needed by `webhook.py` to drive the TwiML flow
"""
import asyncio
import uuid
import logging
from datetime import datetime, timezone
from typing import Optional

# Import sub-agents
from agents.perception import run_perception
from agents.context import run_context
from agents.reasoning import run_reasoning

logger = logging.getLogger(__name__)

# ─── Confidence Gate Thresholds ───────────────────────────────────────────────
CONFIDENCE_AUTO_DISPATCH = 0.90   # > this → Full Autonomy
CONFIDENCE_HUMAN_ESCALATE = 0.60  # < this → Supervisor Alert

async def broadcast_to_dashboard(event: dict):
    """Send a real-time update to all connected React dashboard clients."""
    try:
        from api.routes.dashboard import manager
        await manager.broadcast(event)
    except Exception as e:
        logger.warning(f"WebSocket broadcast failed: {e}")


async def run_orchestrator(
    transcript: str,
    caller_phone: str = "unknown",
    call_sid: Optional[str] = None,
    call_history: Optional[list] = None,
) -> dict:
    """
    The main 4-Agent pipeline entry point.
    Returns the final structured response with all data needed by webhook.py
    """
    pipeline_start = datetime.now(timezone.utc)

    # ── STEP 1: Fire Agent 1 and Agent 2 SIMULTANEOUSLY ──────────────────────
    logger.info(f"[Orchestrator] Starting pipeline for call: {call_sid}")
    perception_result, context_result = await asyncio.gather(
        run_perception(transcript),
        run_context(transcript),
    )
    logger.info(f"[Orchestrator] Agent 1 & 2 complete. Distress: {perception_result['distress_score']}")

    # ── STEP 2: Pass combined results & history to Agent 3 ────────────────────
    reasoning_result = await run_reasoning(perception_result, context_result, transcript, call_history)
    confidence = reasoning_result["confidence_score"]
    logger.info(f"[Orchestrator] Agent 3 complete. Confidence: {confidence:.2f}, Priority: {reasoning_result['priority']}")

    # ── STEP 3: Confidence-Gated Decision Logic ───────────────────────────────
    # The webhook flow handles the actual Twilio response generation,
    # but the orchestrator decides the *Status* and *Gate*.
    if confidence >= CONFIDENCE_AUTO_DISPATCH:
        # GREEN ZONE — Full Autonomy
        status = "ai_processing" # We still confirm before final dispatch
        gate = "green"
        logger.info(f"[Orchestrator] GREEN ZONE")

    elif confidence >= CONFIDENCE_HUMAN_ESCALATE:
        # YELLOW ZONE — Need more info from caller
        status = "ai_processing"
        gate = "yellow"
        logger.info(f"[Orchestrator] YELLOW ZONE")

    else:
        # RED ZONE — AI is unsure, escalate to human IMMEDIATELY
        status = "escalating"
        gate = "red"
        logger.info(f"[Orchestrator] RED ZONE — Will escalate to human.")

    # ── STEP 4: Build the full case payload ──────────────────────────────────
    processing_ms = int((datetime.now(timezone.utc) - pipeline_start).total_seconds() * 1000)
    
    # Bundle everything for webhook.py to save to DB and manage session
    result_payload = {
        "call_sid": call_sid,
        "caller_phone": caller_phone,
        "transcript": transcript,
        "perception": perception_result,
        "context": context_result,
        "reasoning": reasoning_result,
        "status": status,
        "gate": gate,
        "confidence_score": confidence,
        "processing_ms": processing_ms,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        # Flattened fields for easy webhook consumption
        "emotion_level": perception_result["emotion"],
        "emotion_score": perception_result["distress_score"] / 100.0,
        "caller_language": perception_result["language"],
        "intent_type": "emergency",
        "urgency": reasoning_result["priority"].lower(),
        "situation_summary": reasoning_result["action_plan"],
        "location_raw": context_result["location_text"],
        "location_area": context_result["display_name"],
        "location_lat": context_result["lat"],
        "location_lng": context_result["lng"],
        "needs_immediate_dispatch": gate == "green",
        "should_escalate_to_human": gate == "red",
        # Dialog Strings
        "verification_message": reasoning_result["verification_message"],
        "response_after_confirm": reasoning_result["response_after_confirm"],
        "response_if_deny": reasoning_result["response_if_deny"],
        "safety_tip": reasoning_result["safety_tip"]
    }

    # ── STEP 5: Broadcast to React Dashboard via WebSocket ────────────────────
    # (Webhook also broadcasts, but Orchestrator broadcasts full detailed state)
    await broadcast_to_dashboard({
        "event": "agent_insight",
        "call_sid": call_sid,
        "transcript": transcript,
        "priority": reasoning_result["priority"],
        "confidence_score": confidence,
        "gate": gate,
        "status": status,
        "distress_score": perception_result["distress_score"],
        "keywords": perception_result["keywords"],
        "emotion": perception_result["emotion"],
        "language": perception_result["language"],
        "location_text": context_result["location_text"],
        "lat": context_result["lat"],
        "lng": context_result["lng"],
        "action_plan": reasoning_result["action_plan"],
        "reasoning": reasoning_result["reasoning"],
        "processing_ms": processing_ms
    })

    return result_payload
