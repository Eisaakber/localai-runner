import shutil
from pathlib import Path
from typing import Optional, List
from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from backend.security.validation import validate_model_id
from backend.services.model_service import model_service, ModelAnalysisResult
from backend.services.airllm_service import airllm_service, ModelStatusResponse
from backend.services.download_service import download_service, DownloadTaskInfo
from backend.config.settings import settings

router = APIRouter(prefix="/api/models", tags=["Models"])

class ModelAnalyzeRequest(BaseModel):
    model_id: str
    compression: Optional[str] = "None"

class ModelStartRequest(BaseModel):
    compression: Optional[str] = None
    prefetching: Optional[str] = None
    delete_original: Optional[bool] = False

@router.post("/analyze", response_model=ModelAnalysisResult)
def analyze_model_endpoint(req: ModelAnalyzeRequest):
    clean_id = validate_model_id(req.model_id)
    return model_service.analyze_model(clean_id, compression=req.compression or "None")

@router.get("", response_model=List[str])
def list_local_models():
    models_dir = settings.get_models_path()
    if not models_dir.exists():
        return []
    return [d.name.replace("--", "/") for d in models_dir.iterdir() if d.is_dir()]

@router.get("/status", response_model=ModelStatusResponse)
def get_active_model_status():
    return airllm_service.get_status()

@router.post("/download", response_model=DownloadTaskInfo)
def download_model(req: ModelAnalyzeRequest, background_tasks: BackgroundTasks):
    clean_id = validate_model_id(req.model_id)
    return download_service.start_download(clean_id)

@router.post("/prepare")
def prepare_model(req: ModelAnalyzeRequest, background_tasks: BackgroundTasks):
    clean_id = validate_model_id(req.model_id)
    background_tasks.add_task(
        airllm_service.prepare_and_load_model,
        model_id=clean_id,
        compression=req.compression
    )
    return {"status": "preparing", "model_id": clean_id}

@router.post("/start")
def start_model(req: ModelAnalyzeRequest, start_req: ModelStartRequest, background_tasks: BackgroundTasks):
    clean_id = validate_model_id(req.model_id)
    background_tasks.add_task(
        airllm_service.prepare_and_load_model,
        model_id=clean_id,
        compression=start_req.compression,
        prefetching=start_req.prefetching,
        delete_original=start_req.delete_original
    )
    return {"status": "starting", "model_id": clean_id}

@router.post("/stop")
def stop_model():
    success = airllm_service.unload_model()
    return {"status": "stopped", "success": success}

@router.delete("/{model_creator}/{model_name}")
def delete_model(model_creator: str, model_name: str):
    full_id = f"{model_creator}/{model_name}"
    target_dir = settings.get_models_path() / full_id.replace("/", "--")
    shards_dir = settings.get_layer_shards_path() / full_id.replace("/", "--")
    
    deleted = False
    if target_dir.exists():
        shutil.rmtree(target_dir, ignore_errors=True)
        deleted = True
    if shards_dir.exists():
        shutil.rmtree(shards_dir, ignore_errors=True)
        deleted = True

    if not deleted:
        raise HTTPException(status_code=404, detail="Model directory not found.")
        
    return {"status": "deleted", "model_id": full_id}
