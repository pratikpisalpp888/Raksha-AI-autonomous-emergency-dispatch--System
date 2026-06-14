from fastapi import APIRouter, Request, Response, BackgroundTasks, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
import logging
from datetime import datetime
import json
import uuid
import asyncio
import urllib.parse

from services.sarvam_service import sarvam_service

from config import get_settings
from database.connection import get_db
from database.models import Case, CallLog
from core.speech.processor import SpeechProcessor
from services.twilio_service import TwilioService
from services.dispatch_service import DispatchService
from services.sms_service import SMSService
from services.session_service import SessionService
from agents.orchestrator import run_orchestrator
from services.sms_service import SMSService
from services.session_service import SessionService

router = APIRouter(prefix="/api/webhook", tags=["webhook"])
logger = logging.getLogger(__name__)

twilio_service = TwilioService()
dispatch_service = DispatchService()
sms_service = SMSService()
session_service = SessionService()
settings = get_settings()

def validate_twilio_request(request: Request):
    if settings.APP_ENV == "development":
        return True
    return True

@router.post("/voice")
async def handle_incoming_call(request: Request, db: AsyncSession = Depends(get_db)):
    validate_twilio_request(request)
    form_data = await request.form()
    
    caller_phone = form_data.get("From", "Unknown")
    call_sid = form_data.get("CallSid", "")
    
    logger.info(f"Incoming call from {caller_phone}, CallSid: {call_sid}")
    
    call_log = CallLog(
        call_sid=call_sid,
        caller_phone=caller_phone,
        call_status="in-progress",
        twilio_data=dict(form_data)
    )
    db.add(call_log)
    await db.commit()

    # Send location sharing SMS immediately when call connects
    try:
        location_link = f"{settings.APP_BASE_URL or 'https://raksha-ai.app'}/locate/{call_sid}"
        sms_body = (
            f"[Raksha AI - 1092 Helpline] Aapki suraksha hamari zimmedaari hai. "
            f"Please click this link to share your location so help can reach you faster: {location_link}"
        )
        sms_service.twilio_service.send_sms(caller_phone, sms_body)
        logger.info(f"Location SMS sent to {caller_phone}")
    except Exception as e:
        logger.warning(f"Could not send location SMS: {e}")

    language = "hindi"
    twiml = twilio_service.create_greeting_response(language)
    return Response(content=twiml, media_type="application/xml")

@router.post("/process-speech")
async def process_speech(request: Request, db: AsyncSession = Depends(get_db)):
    validate_twilio_request(request)
    form_data = await request.form()
    
    speech_result = form_data.get("SpeechResult", "").strip()
    call_sid = form_data.get("CallSid", "")
    caller_phone = form_data.get("From", "")
    recording_url = form_data.get("RecordingUrl", "")
    
    logger.info(f"Processing speech from {caller_phone}: {speech_result[:80]}...")
    
    try:
        if not speech_result and not recording_url:
            twiml = twilio_service.create_greeting_response("hi")
            return Response(content=twiml, media_type="application/xml")
            
        transcript = speech_result
        
        # ── FIRE THE 4-AGENT BRAIN ───────────────────────────────────────────────
        intent_data = await run_orchestrator(
            transcript=transcript,
            caller_phone=caller_phone,
            call_sid=call_sid
        )
        
        emotion_level = intent_data.get("emotion_level", "distress")
        emotion_score = intent_data.get("emotion_score", 0.5)
        loc_area = intent_data.get("location_area", "")
        loc_lat = intent_data.get("location_lat")
        loc_lng = intent_data.get("location_lng")
        
        today_str = datetime.now().strftime("%Y%m%d")
        seq = str(uuid.uuid4().int)[:4]
        new_id = f"RK{today_str}{seq}"
        
        new_case = Case(
            id=new_id,
            caller_phone=caller_phone,
            raw_transcript=transcript,
            language_detected=intent_data.get("caller_language", "hi"),
            emotion_level=emotion_level,
            emotion_score=emotion_score,
            intent_type=intent_data.get("intent_type", "unknown"),
            location_raw=intent_data.get("location_raw", ""),
            location_area=loc_area,
            location_lat=loc_lat,
            location_lng=loc_lng,
            priority=intent_data.get("urgency", "medium"),
            status="ai_processing",
            ai_summary=intent_data.get("situation_summary", ""),
            verification_question=intent_data.get("verification_message", "")
        )
        db.add(new_case)
        
        from sqlalchemy import select
        call_log = await db.execute(select(CallLog).where(CallLog.call_sid == call_sid))
        log = call_log.scalar_one_or_none()
        if log:
            log.case_id = new_id
        
        await db.commit()
        
        session_service.store_session(call_sid, {
            "case_id": new_id,
            "transcript": transcript,
            "intent": intent_data, # Contains all the dialog logic from Agent 3
            "location": {"extracted": {"best_guess": loc_area}, "geocoded": {"lat": loc_lat, "lng": loc_lng} if loc_lat else None}
        })

        # Broadcast live update to dashboard WebSocket clients
        try:
            from api.routes.dashboard import manager
            await manager.broadcast({
                "event": "case_update",
                "id": new_id,
                "case_id": new_id,
                "caller_phone": caller_phone,
                "transcript": transcript,
                "emotion": emotion_level,
                "emotion_score": emotion_score,
                "priority": intent_data.get("urgency", "medium"),
                "intent": intent_data.get("intent_type", "unknown"),
                "location_text": loc_area,
                "location_lat": loc_lat,
                "location_lng": loc_lng,
                "language": intent_data.get("caller_language", "hi"),
                "gate": "voice",
                "confidence_score": intent_data.get("confidence_score", 0.8),
                "summary": intent_data.get("situation_summary", ""),
                "status": "ai_processing",
                "created_at": datetime.utcnow().isoformat()
            })
        except Exception as ws_err:
            logger.warning(f"WebSocket broadcast failed: {ws_err}")
        
        v_msg = intent_data.get("verification_message", "Did I understand correctly? Say Yes or No. Case ID is [CASE_ID].")
        # Remove unsupported placeholder tokens before TTS
        v_msg = v_msg.replace("[CASE_ID]", new_id).replace("[case_id]", new_id)
        
        # If the gate is RED, orchestrator wants human escalation
        if intent_data.get("gate") == "red":
             twiml = twilio_service.create_escalation_response(intent_data.get("caller_language", "hi"), "+919876543210")
        else:
             twiml = twilio_service.create_verification_response(v_msg, intent_data.get("caller_language", "hi"))
             
        return Response(content=twiml, media_type="application/xml")

    except Exception as e:
        logger.error(f"[/process-speech] FATAL unhandled exception: {e}", exc_info=True)
        # Always return valid TwiML — never let Twilio get a JSON 500
        twiml = twilio_service.create_error_response("hi")
        return Response(content=twiml, media_type="application/xml")

@router.post("/confirm")
async def confirm_case(request: Request, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    validate_twilio_request(request)
    form_data = await request.form()
    
    speech_result = form_data.get("SpeechResult", "").lower()
    call_sid = form_data.get("CallSid", "")
    caller_phone = form_data.get("From", "")

    logger.info(f"[/confirm] call_sid={call_sid} speech='{speech_result[:60]}'")

    try:
        session_data = session_service.get_session(call_sid)
        if not session_data:
            logger.warning(f"[/confirm] No session for {call_sid} — session may have expired")
            twiml = twilio_service.create_error_response("hi")
            return Response(content=twiml, media_type="application/xml")
            
        case_id = session_data["case_id"]
        intent_data = session_data["intent"]
        language = intent_data.get("caller_language", "hi")
        
        # English, Hinglish, Hindi (Devanagari), Kannada (Script)
        affirmative_words = [
            "haan", "ha", "yes", "sahi", "correct", "theek", "ji", "bilkul", 
            "confirmed", "haa", "ho", "true", "right", "aur", "please", "hullu",
            "हाँ", "हा", "जी", "ठीक", "सही", "जरूर", "हां", "हो", "हौदु", "ಸರಿ", "ಹೌದು", "ಆಯ್ತು"
        ]
        
        is_confirmed = any(word in speech_result for word in affirmative_words)

        # If user spoke >4 words when asked to confirm, they're re-explaining → treat as confirmed
        if not is_confirmed and len(speech_result.split()) > 4:
            logger.info(f"[/confirm] Long response treated as implicit confirmation")
            is_confirmed = True
        
        case = await db.get(Case, case_id)
        if not case:
            logger.error(f"[/confirm] Case {case_id} not found in DB")
            twiml = twilio_service.create_error_response(language)
            return Response(content=twiml, media_type="application/xml")
        
        if is_confirmed:
            logger.info(f"[/confirm] CONFIRMED case {case_id}")
            case.status = "confirmed"
            case.caller_confirmed = True
            await db.commit()
            
            # Dispatch help (non-blocking on failure)
            try:
                await dispatch_service.dispatch_help(case_id)
            except Exception as de:
                logger.warning(f"Dispatch failed (non-fatal): {de}")

            # Send SMS (non-blocking on failure)
            try:
                sms_service.send_case_confirmation("+919876543210", case_id, intent_data.get("situation_summary", ""), language)
            except Exception as se:
                logger.warning(f"SMS failed (non-fatal): {se}")

            # Broadcast to dashboard so map + case list refresh instantly
            try:
                from api.routes.dashboard import manager
                await manager.broadcast({
                    "event": "case_update",
                    "case_id": case_id,
                    "status": "confirmed",
                    "location_lat": case.location_lat,
                    "location_lng": case.location_lng,
                    "priority": case.priority,
                    "emotion": case.emotion_level,
                    "intent": case.intent_type,
                })
            except Exception as ws_err:
                logger.warning(f"WS broadcast failed (non-fatal): {ws_err}")

            # Use AI-generated language-specific response with case ID substituted
            confirm_msg = intent_data.get("response_after_confirm", "Thank you. Your Case ID is [CASE_ID]. Help is on the way.")
            ending_msg = intent_data.get("safety_tip", "Please stay calm. Raksha AI is with you.")
            confirm_msg = confirm_msg.replace("[CASE_ID]", case_id).replace("[case_id]", case_id)

            logger.info(f"[/confirm] Sending final response: '{confirm_msg[:60]}'")
            twiml = twilio_service.create_dispatch_confirmed_response(confirm_msg, ending_msg, language)
        else:
            logger.info(f"[/confirm] NOT confirmed — deny path for case {case_id}")
            if intent_data.get("should_escalate_to_human", False):
                twiml = twilio_service.create_escalation_response(language, "+919876543210")
            else:
                deny_msg = intent_data.get("response_if_deny", "कृपया मुझे दोबारा बताएं क्या हुआ।")
                twiml = twilio_service.create_verification_response(deny_msg, language)
        
        session_service.delete_session(call_sid)
        return Response(content=twiml, media_type="application/xml")

    except Exception as e:
        logger.error(f"[/confirm] FATAL unhandled exception: {e}", exc_info=True)
        # Always return valid TwiML — never let Twilio get a JSON 500
        twiml = twilio_service.create_error_response("hi")
        return Response(content=twiml, media_type="application/xml")

@router.post("/no-input")
async def no_input(request: Request):
    validate_twilio_request(request)
    form_data = await request.form()
    call_sid = form_data.get("CallSid", "")
    
    # Safe attempts counter (works without Redis)
    attempts = 1
    if session_service.use_redis:
        try:
            attempts = session_service.redis_client.incr(f"attempts:{call_sid}")
            if attempts == 1:
                session_service.redis_client.expire(f"attempts:{call_sid}", 3600)
        except:
            pass
        
    if attempts < 3:
        response = twilio_service.create_greeting_response("hi")
    else:
        response = twilio_service.create_escalation_response("hi", "+919876543210")
        
    return Response(content=response, media_type="application/xml")

@router.post("/recording")
async def process_recording(request: Request, db: AsyncSession = Depends(get_db)):
    form_data = await request.form()
    call_sid = form_data.get("CallSid", "")
    recording_url = form_data.get("RecordingUrl", "")
    
    from sqlalchemy import select
    call_log = await db.execute(select(CallLog).where(CallLog.call_sid == call_sid))
    log = call_log.scalar_one_or_none()
    if log:
        log.audio_url = recording_url
        await db.commit()
        
    return Response(status_code=200)

@router.post("/call-status")
async def call_status(request: Request, db: AsyncSession = Depends(get_db)):
    form_data = await request.form()
    call_sid = form_data.get("CallSid", "")
    status = form_data.get("CallStatus", "")
    duration = form_data.get("CallDuration", None)
    
    from sqlalchemy import select
    call_log = await db.execute(select(CallLog).where(CallLog.call_sid == call_sid))
    log = call_log.scalar_one_or_none()
    if log:
        log.call_status = status
        if duration:
            log.call_duration = int(duration)
        await db.commit()
        
    return Response(status_code=200)

@router.get("/tts")
async def get_tts(text: str, lang: str = "hi-IN", gender: str = "female"):
    """
    Text-to-Speech endpoint called by Twilio <Play> directives.
    Text cleaning is handled inside sarvam_service.generate_speech().
    Audio is cached in-memory after first generation.
    """
    try:
        audio_bytes = await sarvam_service.generate_speech(text, lang, gender=gender)
        if not audio_bytes:
            logger.error(f"TTS returned nothing for: {text[:60]}")
            return Response(status_code=500, content=b"TTS Generation Failed")
        return Response(content=audio_bytes, media_type="audio/wav")
    except Exception as e:
        logger.error(f"TTS Endpoint Exception: {e}")
        return Response(status_code=500, content=str(e).encode())
