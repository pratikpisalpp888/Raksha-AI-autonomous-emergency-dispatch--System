import asyncio
from core.location.extractor import LocationExtractor

async def run():
    ex = LocationExtractor()
    res = await ex.geocode_location('mg road', 'Bangalore')
    print(res)

asyncio.run(run())
