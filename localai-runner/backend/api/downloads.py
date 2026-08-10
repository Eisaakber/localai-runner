from typing import List
from fastapi import APIRouter, HTTPException
from backend.services.download_service import download_service, DownloadTaskInfo

router = APIRouter(prefix="/api/downloads", tags=["Downloads"])

@router.get("", response_model=List[DownloadTaskInfo])
def list_downloads():
    return download_service.get_all_tasks()

@router.post("/{task_id}/cancel")
def cancel_download_task(task_id: str):
    success = download_service.cancel_download(task_id)
    if not success:
        raise HTTPException(status_code=404, detail="Task ID not found or already finished.")
    return {"status": "cancelled", "task_id": task_id}
