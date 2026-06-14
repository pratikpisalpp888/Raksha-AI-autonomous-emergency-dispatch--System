from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from typing import List, Dict, Any, cast
from datetime import datetime, timedelta, timezone
from pydantic import BaseModel
import asyncio
import json

from database.connection import get_db
from database.models import Case, DispatchUnit

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

class HeatmapItem(BaseModel):
    lat: float
    lng: float
    priority: str
    case_id: str
    intent: str
    emotion: str

class UnitItem(BaseModel):
    id: str
    name: str
    type: str
    lat: float
    lng: float
    is_available: bool

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.max_connections = 50 # Safety limit to prevent flood crashes

    async def connect(self, websocket: WebSocket):
        # Flood protection
        if len(self.active_connections) >= self.max_connections:
            print(f"🛑 [WS] FLOOD PROTECTION: Rejecting connection from {websocket.client}")
            await websocket.close(code=1008) # Policy Violation
            return

        try:
            await websocket.accept()
            self.active_connections.append(websocket)
            client_id = f"{websocket.client.host}:{websocket.client.port}" if websocket.client else "unknown"
            print(f"✅ [WS] CONNECTED: {client_id} | Total active: {len(self.active_connections)}")
        except Exception as e:
            print(f"❌ [WS] ACCEPT FAILED: {e}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            client_id = f"{websocket.client.host}:{websocket.client.port}" if websocket.client else "unknown"
            print(f"👋 [WS] DISCONNECTED: {client_id} | Total active: {len(self.active_connections)}")

    async def broadcast(self, message: Any):
        if isinstance(message, dict):
            payload = json.dumps(message)
        else:
            payload = str(message)
            
        # Create a copy to iterate safely
        for connection in list(self.active_connections):
            try:
                await connection.send_text(payload)
            except Exception:
                # Connection might be dead, it will be cleaned up by its own loop
                pass

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

manager = ConnectionManager()

@router.get("/live-stats")
async def get_live_stats(db: AsyncSession = Depends(get_db)):
    """Returns real-time stats for the dashboard."""
    try:
        now = datetime.utcnow()
        
        # Past boundaries
        past_1h = now - timedelta(hours=1)
        past_24h = now - timedelta(hours=24)
        past_7d = now - timedelta(days=7)

        stmt_all = select(Case).where(Case.created_at >= past_7d)
        result = await db.execute(stmt_all)
        all_cases = result.scalars().all()

        stats = {
            "calls_last_1h": sum(1 for c in all_cases if c.created_at >= past_1h),
            "calls_last_24h": sum(1 for c in all_cases if c.created_at >= past_24h),
            "calls_last_7d": len(all_cases),
            "active_calls_count": sum(1 for c in all_cases if c.status not in ["resolved", "false_alarm"]),
            "resolved_count": sum(1 for c in all_cases if c.status == "resolved" and c.created_at >= past_24h),
            "emotion_distribution": {
                "calm": sum(1 for c in all_cases if c.created_at >= past_24h and c.emotion_level == "calm" and c.status != "resolved"),
                "concerned": sum(1 for c in all_cases if c.created_at >= past_24h and c.emotion_level == "concerned" and c.status != "resolved"),
                "distressed": sum(1 for c in all_cases if c.created_at >= past_24h and c.emotion_level == "distressed" and c.status != "resolved"),
                "panic": sum(1 for c in all_cases if c.created_at >= past_24h and c.emotion_level == "panic" and c.status != "resolved"),
            },
            "priority_distribution": {
                "critical": sum(1 for c in all_cases if c.created_at >= past_24h and c.priority == "critical" and c.status != "resolved"),
                "high": sum(1 for c in all_cases if c.created_at >= past_24h and c.priority == "high" and c.status != "resolved"),
                "medium": sum(1 for c in all_cases if c.created_at >= past_24h and c.priority == "medium" and c.status != "resolved"),
                "low": sum(1 for c in all_cases if c.created_at >= past_24h and c.priority == "low" and c.status != "resolved"),
            },
            "avg_response_time": 45.2 
        }
        return stats
    except Exception as e:
        print(f"⚠️ Stats Error (Offline Mode?): {e}")
        # Return fallback data so frontend doesn't crash
        return {
            "calls_last_1h": 0, "calls_last_24h": 0, "calls_last_7d": 0,
            "active_calls_count": 0,
            "resolved_count": 0,
            "emotion_distribution": {"calm": 0, "concerned": 0, "distressed": 0, "panic": 0},
            "priority_distribution": {"critical": 0, "high": 0, "medium": 0, "low": 0},
            "avg_response_time": 0
        }

@router.get("/heatmap", response_model=List[HeatmapItem])
async def get_heatmap_data(db: AsyncSession = Depends(get_db)):
    """Returns data for map view from the last 24 hours."""
    try:
        past_24h = datetime.utcnow() - timedelta(hours=24)
        # Only show non-resolved cases on the map
        stmt = select(Case).where(
            and_(
                Case.created_at >= past_24h,
                Case.location_lat.is_not(None),
                Case.location_lng.is_not(None),
                Case.status != 'resolved'
            )
        ).order_by(Case.created_at.desc())
        
        result = await db.execute(stmt)
        cases = result.scalars().all()

        items = []
        for case in cases:
            c: Any = case
            items.append(HeatmapItem(
                lat=float(c.location_lat),
                lng=float(c.location_lng),
                priority=(c.priority or "medium").lower(),
                case_id=str(c.id),
                intent=str(c.intent_type or "unknown"),
                emotion=(c.emotion_level or "unknown").lower()
            ))
        return items
    except Exception as e:
        print(f"⚠️ Heatmap Error: {e}")
        return []

@router.get("/units", response_model=List[UnitItem])
async def get_units(db: AsyncSession = Depends(get_db)):
    """Returns dispatch units/police stations. Dynamically adds stations from active cases."""
    try:
        # 1. Get static units from DB
        result = await db.execute(select(DispatchUnit))
        units = result.scalars().all()
        
        final_units = []
        
        for u in units:
            if u.current_lat and u.current_lng:
                unit: Any = u
                final_units.append(UnitItem(
                    id=str(unit.id), name=str(unit.unit_name), type=str(unit.unit_type),
                    lat=float(unit.current_lat), lng=float(unit.current_lng), is_available=bool(unit.is_available)
                ))

        # 3. DISCOVER nearby stations from recent cases (last 1 hour)
        past_1h = datetime.utcnow() - timedelta(hours=1)
        stmt = select(Case).where(and_(Case.created_at >= past_1h, Case.notes.is_not(None)))
        result = await db.execute(stmt)
        active_cases = result.scalars().all()
        
        for case in active_cases:
            try:
                station_info = json.loads(str(case.notes))
                if station_info and "lat" in station_info:
                    # Check if we already added a station with this name
                    if not any(u.name == station_info["name"] for u in final_units):
                        final_units.append(UnitItem(
                            id=str(abs(hash(case.id)) % 10000),
                            name=station_info["name"],
                            type="police",
                            lat=station_info["lat"],
                            lng=station_info["lng"],
                            is_available=True
                        ))
            except:
                continue

        return final_units
    except Exception as e:
        print(f"⚠️ Units Error: {e}")
        return []

@router.websocket("/ws/live-updates")
async def websocket_live_updates(websocket: WebSocket):
    """
    Ultra-stable WebSocket handler.
    """
    await manager.connect(websocket)
    try:
        while True:
            # We don't actually expect data from the client, 
            # so we just wait for the connection to stay alive.
            try:
                # receive_text() will block until data or disconnect
                await asyncio.wait_for(websocket.receive_text(), timeout=45.0)
            except asyncio.TimeoutError:
                # Keep alive ping
                await websocket.send_text(json.dumps({"type": "ping"}))
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"⚠️ [WS] Loop Exception: {e}")
        manager.disconnect(websocket)
