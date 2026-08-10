import os
import sys
import time
import subprocess
import webbrowser
import urllib.request
import json
from pathlib import Path

PORT = 8000
BACKEND_URL = f"http://127.0.0.1:{PORT}"
HEALTH_URL = f"{BACKEND_URL}/api/health"

def is_backend_healthy() -> bool:
    try:
        req = urllib.request.urlopen(HEALTH_URL, timeout=1.5)
        if req.status == 200:
            data = json.loads(req.read().decode("utf-8"))
            return data.get("status") == "ok"
    except Exception:
        pass
    return False

def launch_application():
    print("=" * 60)
    print("           LOCALAI RUNNER (AirLLM v3.1.0)")
    print("=" * 60)
    print("[1/4] Starting LocalAI Runner Python Engine...")

    # Determine execution root
    base_dir = Path(__file__).parent.parent.resolve()
    
    # Hide console window on Windows when starting backend subprocess
    creation_flags = 0
    if os.name == "nt" and hasattr(subprocess, "CREATE_NO_WINDOW"):
        creation_flags = subprocess.CREATE_NO_WINDOW

    # Start FastAPI backend process
    cmd = [sys.executable, "-m", "uvicorn", "backend.main:app", "--host", "127.0.0.1", "--port", str(PORT)]
    
    backend_process = subprocess.Popen(
        cmd,
        cwd=str(base_dir),
        creationflags=creation_flags
    )

    print("[2/4] Waiting for backend service health check...")
    start_time = time.time()
    healthy = False
    while time.time() - start_time < 30:
        if is_backend_healthy():
            healthy = True
            break
        time.sleep(0.5)

    if not healthy:
        print("[ERROR] Backend failed to launch within 30 seconds.")
        backend_process.terminate()
        sys.exit(1)

    print(f"[3/4] Python Backend is online at {BACKEND_URL}")
    print(f"[4/4] Opening Web Interface in your default browser...")
    webbrowser.open(BACKEND_URL)

    try:
        backend_process.wait()
    except KeyboardInterrupt:
        print("\nStopping LocalAI Runner backend...")
        backend_process.terminate()

if __name__ == "__main__":
    launch_application()
