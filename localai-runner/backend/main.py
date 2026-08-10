import os
import json
import asyncio
import logging
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Set, Dict, Any
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.config.settings import settings
from backend.api import system, models, chat, downloads, diagnostics, settings as settings_api
from backend.services.airllm_service import airllm_service
from backend.services.download_service import download_service
from backend.services.monitoring_service import monitoring_service

# Logging setup
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("LocalAIRunner")

# Active WebSocket connections
active_connections: Set[WebSocket] = set()

def broadcast_ws_message(message: Dict[str, Any]):
    """Thread-safe WebSocket broadcaster."""
    if not active_connections:
        return
    msg_str = json.dumps(message)
    loop = None
    try:
        loop = asyncio.get_event_loop()
    except RuntimeError:
        pass

    for conn in list(active_connections):
        try:
            if loop and loop.is_running():
                asyncio.run_coroutine_threadsafe(conn.send_text(msg_str), loop)
        except Exception:
            pass

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Setup WS callbacks
    airllm_service.set_ws_callback(broadcast_ws_message)
    download_service.set_ws_callback(broadcast_ws_message)
    monitoring_service.set_ws_callback(broadcast_ws_message)
    monitoring_service.start_monitoring(interval_seconds=1.5)
    
    logger.info(f"LocalAI Runner backend starting on http://{settings.HOST}:{settings.PORT}")
    yield
    monitoring_service.stop_monitoring()
    logger.info("LocalAI Runner backend shutting down.")

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    lifespan=lifespan
)

# Strict CORS: localhost only by default
origins = [
    "http://127.0.0.1:8000",
    "http://localhost:8000",
    "http://127.0.0.1:5173",
    "http://localhost:5173"
]
if settings.ALLOW_LAN_ACCESS:
    origins.append("*")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(system.router)
app.include_router(models.router)
app.include_router(chat.router)
app.include_router(downloads.router)
app.include_router(diagnostics.router)
app.include_router(settings_api.router)

# WebSocket Endpoint
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_connections.add(websocket)
    logger.info(f"WebSocket client connected: {websocket.client}")
    try:
        while True:
            data = await websocket.receive_text()
            # ECHO or process WS input if needed
    except WebSocketDisconnect:
        active_connections.remove(websocket)
        logger.info("WebSocket client disconnected.")
    except Exception as e:
        if websocket in active_connections:
            active_connections.remove(websocket)

# Serve built static frontend in production if dist directory exists
frontend_dist = Path(__file__).parent.parent / "frontend" / "dist"
if frontend_dist.exists() and (frontend_dist / "index.html").exists():
    app.mount("/", StaticFiles(directory=str(frontend_dist), html=True), name="static_frontend")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host=settings.HOST, port=settings.PORT, reload=False)
