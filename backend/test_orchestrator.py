import asyncio
import time
from agents.orchestrator import run_orchestrator

async def main():
    transcript = "आई एम नियर बैंगलोर स्टेशन एंड समवन स्टॉल माय पॉकेट प्लीज़ हेल्प मी"
    print("Starting Orchestrator...")
    start_time = time.time()
    
    result = await run_orchestrator(transcript)
    
    end_time = time.time()
    print(f"Finished in {end_time - start_time:.2f} seconds")
    print(f"Priority: {result.get('urgency')}")
    print(f"Gate: {result.get('gate')}")

if __name__ == "__main__":
    asyncio.run(main())
