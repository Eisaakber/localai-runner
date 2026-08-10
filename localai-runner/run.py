import sys
import os
import time
import subprocess
import webbrowser
import urllib.request
import json
from pathlib import Path

PORT = 8000
HOST = "127.0.0.1"
BACKEND_URL = f"http://{HOST}:{PORT}"
HEALTH_URL = f"{BACKEND_URL}/api/health"

def verify_and_install_dependencies():
    """Ensure essential requirements are installed."""
    base_dir = Path(__file__).parent.resolve()
    req_file = base_dir / "requirements.txt"

    required_packages = ["fastapi", "uvicorn", "pydantic", "psutil", "huggingface_hub", "airllm"]
    missing = []
    
    import importlib.util
    for pkg in required_packages:
        if importlib.util.find_spec(pkg) is None:
            missing.append(pkg)

    if missing and req_file.exists():
        print(f"[Setup] Missing dependencies detected ({', '.join(missing)}). Installing requirements...")
        try:
            subprocess.run(
                [sys.executable, "-m", "pip", "install", "-r", str(req_file)],
                check=True
            )
            print("[Setup] Dependencies successfully installed!")
        except Exception as e:
            print(f"[Warning] Pip install produced an error: {e}")

def is_backend_healthy() -> bool:
    try:
        req = urllib.request.urlopen(HEALTH_URL, timeout=1.5)
        if req.status == 200:
            data = json.loads(req.read().decode("utf-8"))
            return data.get("status") == "ok"
    except Exception:
        pass
    return False

def main():
    if hasattr(sys.stdout, 'reconfigure'):
        try:
            sys.stdout.reconfigure(encoding='utf-8')
        except Exception:
            pass

    print("=" * 65)
    print("        LOCALAI RUNNER -- 1-CLICK AIRLLM APPLICATION")
    print("=" * 65)

    base_dir = Path(__file__).parent.resolve()
    os.chdir(str(base_dir))

    # Step 1: Dependencies check
    print("[1/4] Checking Python runtime & AirLLM v3.1.0 dependencies...")
    verify_and_install_dependencies()

    # Step 2: Launch FastAPI server
    print(f"[2/4] Starting Python FastAPI Backend on {HOST}:{PORT}...")
    
    creation_flags = 0
    if os.name == "nt" and hasattr(subprocess, "CREATE_NO_WINDOW"):
        creation_flags = subprocess.CREATE_NO_WINDOW

    cmd = [sys.executable, "-m", "uvicorn", "backend.main:app", "--host", HOST, "--port", str(PORT)]
    
    server_process = subprocess.Popen(
        cmd,
        cwd=str(base_dir),
        creationflags=creation_flags
    )

    # Step 3: Wait for API health check
    print("[3/4] Waiting for backend services to initialize...")
    start_time = time.time()
    healthy = False
    while time.time() - start_time < 30:
        if is_backend_healthy():
            healthy = True
            break
        time.sleep(0.5)

    if not healthy:
        print("\n[ERROR] Server startup timed out after 30 seconds.")
        server_process.terminate()
        sys.exit(1)

    # Step 4: Open web browser automatically
    print(f"[4/4] Web UI is ready! Opening default browser to {BACKEND_URL} ...\n")
    print(f"-> Application UI: {BACKEND_URL}")
    print("-> Press Ctrl+C in this terminal window to stop the server at any time.\n")
    
    webbrowser.open(BACKEND_URL)

    try:
        server_process.wait()
    except KeyboardInterrupt:
        print("\n[Shutdown] Stopping LocalAI Runner...")
        server_process.terminate()
        print("[Shutdown] LocalAI Runner stopped cleanly.")

if __name__ == "__main__":
    main()
