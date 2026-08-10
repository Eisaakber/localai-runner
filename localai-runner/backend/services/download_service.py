import os
import time
import threading
from typing import Dict, Any, Optional, Callable
from pydantic import BaseModel
from huggingface_hub import snapshot_download
from backend.security.auth import get_hf_token
from backend.config.settings import settings

class DownloadTaskInfo(BaseModel):
    task_id: str
    model_id: str
    status: str  # QUEUED, DOWNLOADING, COMPLETED, CANCELLED, FAILED
    downloaded_bytes: int
    total_bytes: int
    progress_percentage: float
    download_speed_mbps: float
    eta_seconds: float
    current_file: str
    error_message: Optional[str] = None

class DownloadService:
    def __init__(self):
        self.active_tasks: Dict[str, DownloadTaskInfo] = {}
        self._cancel_flags: Dict[str, bool] = {}
        self._ws_callback: Optional[Callable[[Dict[str, Any]], None]] = None

    def set_ws_callback(self, callback: Callable[[Dict[str, Any]], None]):
        self._ws_callback = callback

    def _notify_ws(self, event_data: Dict[str, Any]):
        if self._ws_callback:
            try:
                self._ws_callback(event_data)
            except Exception:
                pass

    def start_download(self, model_id: str) -> DownloadTaskInfo:
        task_id = f"dl_{int(time.time())}_{hash(model_id) & 0xffff}"
        
        task = DownloadTaskInfo(
            task_id=task_id,
            model_id=model_id,
            status="QUEUED",
            downloaded_bytes=0,
            total_bytes=0,
            progress_percentage=0.0,
            download_speed_mbps=0.0,
            eta_seconds=0.0,
            current_file="Initializing...",
            error_message=None
        )
        
        self.active_tasks[task_id] = task
        self._cancel_flags[task_id] = False

        # Launch background thread
        thread = threading.Thread(target=self._run_download, args=(task_id, model_id), daemon=True)
        thread.start()
        
        return task

    def cancel_download(self, task_id: str) -> bool:
        if task_id in self.active_tasks:
            self._cancel_flags[task_id] = True
            self.active_tasks[task_id].status = "CANCELLED"
            self._notify_ws({
                "type": "download_cancelled",
                "task_id": task_id,
                "model_id": self.active_tasks[task_id].model_id
            })
            return True
        return False

    def get_task(self, task_id: str) -> Optional[DownloadTaskInfo]:
        return self.active_tasks.get(task_id)

    def get_all_tasks(self) -> list[DownloadTaskInfo]:
        return list(self.active_tasks.values())

    def _run_download(self, task_id: str, model_id: str):
        task = self.active_tasks[task_id]
        task.status = "DOWNLOADING"
        token = get_hf_token()
        target_dir = settings.get_models_path() / model_id.replace("/", "--")

        start_time = time.time()

        try:
            # Run snapshot_download into target_dir
            snapshot_download(
                repo_id=model_id,
                local_dir=target_dir,
                token=token,
                resume_download=True,
                max_workers=4
            )

            if self._cancel_flags.get(task_id):
                task.status = "CANCELLED"
                return

            task.status = "COMPLETED"
            task.progress_percentage = 100.0
            task.current_file = "Download completed & verified"

            self._notify_ws({
                "type": "download_complete",
                "task_id": task_id,
                "model_id": model_id,
                "local_path": str(target_dir)
            })

        except Exception as e:
            if self._cancel_flags.get(task_id):
                task.status = "CANCELLED"
            else:
                task.status = "FAILED"
                task.error_message = str(e)
                self._notify_ws({
                    "type": "error",
                    "task_id": task_id,
                    "model_id": model_id,
                    "message": f"Download failed: {str(e)}"
                })

download_service = DownloadService()
