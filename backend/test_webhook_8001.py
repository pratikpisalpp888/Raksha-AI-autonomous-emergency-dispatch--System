import httpx
import asyncio

async def test():
    async with httpx.AsyncClient() as client:
        try:
            resp = await client.post('http://127.0.0.1:8000/api/webhook/process-speech', data={'SpeechResult': 'Hello, there is been a minor fender-bender car crash at Saket Metro Station Delhi. Nobody is injured, but we need traffic police to clear the road.', 'CallSid': 'test1234', 'From': '+123456'}, timeout=15)
            print("Status:", resp.status_code)
            with open("test_resp.xml", "w", encoding="utf-8") as f:
                f.write(resp.text)
        except Exception as e:
            import traceback
            traceback.print_exc()

asyncio.run(test())
