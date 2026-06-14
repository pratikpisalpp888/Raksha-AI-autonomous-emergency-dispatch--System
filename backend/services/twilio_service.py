import logging
import urllib.parse
from typing import Dict, Any
from twilio.rest import Client
from twilio.twiml.voice_response import VoiceResponse, Gather, Play, Dial, Pause
from twilio.request_validator import RequestValidator

from config import get_settings

logger = logging.getLogger(__name__)

# Static greeting texts — kept short so TTS finishes in <2 seconds
GREETINGS = {
    "hi": "नमस्ते, राक्षा AI 1092 हेल्पलाइन। बताइए, क्या हुआ?",
    "kn": "ನಮಸ್ಕಾರ, ರಕ್ಷಾ AI 1092 ಹೆಲ್ಪ್‌ಲೈನ್. ದಯವಿಟ್ಟು ಹೇಳಿ, ಏನು ಆಯಿತು?",
    "en": "Hello, Raksha AI 1092 Helpline. Please tell me your emergency.",
}

LANG_CODES = {
    "hi": "hi-IN", "hindi": "hi-IN", "hinglish": "hi-IN",
    "kn": "kn-IN", "kannada": "kn-IN",
    "en": "en-IN", "english": "en-IN",
}


def _lang(language: str) -> str:
    return LANG_CODES.get(language.lower(), "hi-IN")


def _tts_url(text: str, lang: str) -> str:
    """Build a relative TTS play URL, safely URL-encoding the text."""
    return f"/api/webhook/tts?text={urllib.parse.quote(text, safe='')}&lang={lang}"


class TwilioService:
    def __init__(self):
        settings = get_settings()
        self.account_sid  = settings.TWILIO_ACCOUNT_SID
        self.auth_token   = settings.TWILIO_AUTH_TOKEN
        self.phone_number = settings.TWILIO_PHONE_NUMBER

        self.client    = Client(self.account_sid, self.auth_token)
        self.validator = RequestValidator(self.auth_token)

    def validate_webhook(self, url: str, params: dict, signature: str) -> bool:
        ok = self.validator.validate(url, params, signature)
        if not ok:
            logger.warning(f"Invalid Twilio webhook signature on URL: {url}")
        return ok

    # ------------------------------------------------------------------
    # GREETING  (instant — audio is pre-cached by warmup via Sarvam)
    # ------------------------------------------------------------------
    def create_greeting_response(self, language: str = "hi") -> str:
        response = VoiceResponse()
        lang_code = _lang(language)
        key = "hi" if "hi" in language.lower() else ("kn" if "kn" in language.lower() else "en")
        text = GREETINGS[key]

        gather = Gather(
            input="speech",
            action="/api/webhook/process-speech",
            speechTimeout="3",
            timeout=20,
            language=lang_code
        )
        # Greeting uses <Play> + Sarvam because it's PRE-CACHED at startup
        gather.play(_tts_url(text, lang_code))
        response.append(gather)
        response.redirect("/api/webhook/no-input")
        return str(response)

    # ------------------------------------------------------------------
    # VERIFICATION  (dynamic — uses native <Say> for 100% reliability)
    # ------------------------------------------------------------------
    def create_verification_response(self, verification_text: str, language: str) -> str:
        response   = VoiceResponse()
        lang_code  = _lang(language)

        v_text = verification_text[:400] if verification_text else "Did I understand correctly? Say Yes or No."

        gather = Gather(
            input="speech",
            action="/api/webhook/confirm",
            speechTimeout="3",
            timeout=15,
            language=lang_code
        )
        # Use Twilio's native <Say> — no TTS API dependency, always works
        gather.say(v_text, language=lang_code)
        response.append(gather)
        response.redirect("/api/webhook/no-input")
        return str(response)

    # ------------------------------------------------------------------
    # DISPATCH CONFIRMED  (final message + goodbye — native <Say>)
    # ------------------------------------------------------------------
    def create_dispatch_confirmed_response(self, message: str, ending_greeting: str, language: str) -> str:
        response  = VoiceResponse()
        lang_code = _lang(language)

        msg     = (message or "Help is on the way.")[:300]
        ending  = (ending_greeting or "Stay safe, we are with you.")[:300]

        # Use native <Say> for guaranteed audio playback
        response.say(msg, language=lang_code)
        response.pause(length=1)
        response.say(ending, language=lang_code)
        response.pause(length=1)
        response.hangup()
        return str(response)

    # ------------------------------------------------------------------
    # ESCALATION  (transfer to human officer)
    # ------------------------------------------------------------------
    def create_escalation_response(self, language: str, agent_number: str) -> str:
        response  = VoiceResponse()
        lang_code = _lang(language)
        text = "कृपया प्रतीक्षा करें, हम आपको अधिकारी से जोड़ रहे हैं।" if lang_code == "hi-IN" \
               else "Please wait while we connect you to an officer."

        response.say(text, language=lang_code)
        dial = Dial(timeout=30)
        dial.number(agent_number)
        response.append(dial)
        fallback = "The officer is currently unavailable. Please call 112 immediately."
        response.say(fallback, language="en-IN")
        return str(response)

    # ------------------------------------------------------------------
    # ERROR FALLBACK
    # ------------------------------------------------------------------
    def create_error_response(self, language: str) -> str:
        response = VoiceResponse()
        lang_code = _lang(language)
        if lang_code == "hi-IN":
            text = "हमें खेद है, कृपया तुरंत 112 डायल करें।"
        else:
            text = "We are sorry. Please dial 112 immediately for emergency assistance."
        response.say(text, language=lang_code)
        response.hangup()
        return str(response)

    # ------------------------------------------------------------------
    # OUTBOUND / SMS HELPERS
    # ------------------------------------------------------------------
    async def make_outbound_call(self, to_number: str, message: str) -> Dict[str, Any]:
        try:
            call = self.client.calls.create(
                twiml=f"<Response><Say>{message}</Say></Response>",
                to=to_number,
                from_=self.phone_number,
            )
            return {"success": True, "call_sid": call.sid, "error": None}
        except Exception as e:
            logger.error(f"Outbound call failed: {e}")
            return {"success": False, "call_sid": None, "error": str(e)}

    def send_sms(self, to_number: str, message: str, language: str = "hindi") -> Dict[str, Any]:
        try:
            msg = self.client.messages.create(
                body=message,
                from_=self.phone_number,
                to=to_number,
            )
            return {"success": True, "message_sid": msg.sid, "error": None}
        except Exception as e:
            logger.error(f"SMS send failed: {e}")
            return {"success": False, "message_sid": None, "error": str(e)}
