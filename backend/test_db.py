import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
async def test():
    try:
        engine = create_async_engine('postgresql+asyncpg://postgres:9321775733pp@db.uzwkxslsdygngqohseom.supabase.co:5432/postgres', connect_args={'timeout': 5})
        async with engine.begin() as conn:
            await conn.run_sync(lambda x: None)
        print('success')
    except Exception as e:
        print('ERROR:', e)
asyncio.run(test())
