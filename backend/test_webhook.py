import httpx
import asyncio

async def test():
    async with httpx.AsyncClient() as client:
        try:
            resp = await client.post('http://127.0.0.1:8000/api/webhook/process-speech', data={'SpeechResult': 'help me', 'CallSid': 'test1234', 'From': '+123456'}, timeout=10)
            print(resp.status_code)
            print(resp.text)
        except Exception as e:
            print("Error:", e)

asyncio.run(test())
