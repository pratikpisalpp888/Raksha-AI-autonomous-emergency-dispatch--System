"""
Location Service — Real-Time GPS Extraction via SMS Link
When a call comes in, this service:
  1. Sends an SMS to the caller with a short link
  2. That link opens a lightweight HTML page on the caller's phone
  3. The page uses the browser's Geolocation API to grab precise GPS
  4. GPS is sent back to the backend via POST and broadcast to the dashboard
"""
from twilio.rest import Client as TwilioClient
from config import get_settings
import logging

logger = logging.getLogger(__name__)
settings = get_settings()


def get_twilio_client():
    return TwilioClient(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)


async def send_location_sms(caller_phone: str, call_sid: str, base_url: str):
    """
    Sends an SMS to the caller with a GPS location-sharing link.
    The link opens a minimal page that auto-captures their coordinates.
    """
    try:
        client = get_twilio_client()
        location_url = f"{base_url}/api/webhook/locate/{call_sid}"
        
        message_body = (
            f"🚨 Raksha AI Emergency\n"
            f"Aapki safety ke liye, yeh link kholein taaki hum aapki location track kar sakein:\n"
            f"{location_url}\n"
            f"(Open this link so we can find your exact location)"
        )
        
        message = client.messages.create(
            body=message_body,
            from_=settings.TWILIO_PHONE_NUMBER,
            to=caller_phone
        )
        logger.info(f"[Location SMS] Sent to {caller_phone} | SID: {message.sid}")
        return True
    except Exception as e:
        logger.error(f"[Location SMS] Failed: {e}")
        return False
