import asyncio
import logging
from services.sarvam_service import sarvam_service

logging.basicConfig(level=logging.DEBUG)

async def run():
    res = await sarvam_service.generate_speech('नमस्ते')
    print('Result length:', len(res) if res else 'None')

asyncio.run(run())
