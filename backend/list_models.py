import asyncio
from google import genai
from config import get_settings

async def main():
    settings = get_settings()
    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    
    print("Available Models:")
    for model in client.models.list():
        print(model.name)

if __name__ == "__main__":
    asyncio.run(main())
