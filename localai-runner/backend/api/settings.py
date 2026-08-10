from typing import Optional
from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from backend.config.settings import settings
from backend.security.auth import get_masked_token, set_hf_token, remove_hf_token
from backend.services.dependency_service import dependency_service, RuntimeHealthReport

router = APIRouter(prefix="/api", tags=["Settings"])

class SettingsPayload(BaseModel):
    compression: Optional[str] = "None"
    prefetching: Optional[str] = "Automatic"
    profiling_mode: Optional[bool] = False
    delete_original_model: Optional[bool] = False
    offline_mode: Optional[bool] = False
    hf_token: Optional[str] = None
    custom_models_dir: Optional[str] = None
    custom_cache_dir: Optional[str] = None
    custom_layer_shards_dir: Optional[str] = None

class SettingsResponse(BaseModel):
    compression: str
    prefetching: str
    profiling_mode: bool
    delete_original_model: bool
    offline_mode: bool
    hf_token_masked: Optional[str]
    models_dir: str
    cache_dir: str
    layer_shards_dir: str

@router.get("/settings", response_model=SettingsResponse)
def get_application_settings():
    return SettingsResponse(
        compression=settings.DEFAULT_COMPRESSION,
        prefetching=settings.DEFAULT_PREFETCHING,
        profiling_mode=settings.PROFILING_MODE,
        delete_original_model=settings.DELETE_ORIGINAL_MODEL,
        offline_mode=settings.OFFLINE_MODE,
        hf_token_masked=get_masked_token(),
        models_dir=str(settings.get_models_path()),
        cache_dir=str(settings.get_cache_path()),
        layer_shards_dir=str(settings.get_layer_shards_path())
    )

@router.post("/settings", response_model=SettingsResponse)
def update_application_settings(payload: SettingsPayload):
    if payload.compression in ["None", "8bit", "4bit"]:
        settings.DEFAULT_COMPRESSION = payload.compression
    if payload.prefetching in ["Automatic", "Enabled", "Disabled"]:
        settings.DEFAULT_PREFETCHING = payload.prefetching
    if payload.profiling_mode is not None:
        settings.PROFILING_MODE = payload.profiling_mode
    if payload.delete_original_model is not None:
        settings.DELETE_ORIGINAL_MODEL = payload.delete_original_model
    if payload.offline_mode is not None:
        settings.OFFLINE_MODE = payload.offline_mode

    if payload.hf_token is not None:
        if payload.hf_token.strip() == "":
            remove_hf_token()
        else:
            set_hf_token(payload.hf_token)

    if payload.custom_models_dir:
        settings.custom_models_dir = payload.custom_models_dir
    if payload.custom_cache_dir:
        settings.custom_cache_dir = payload.custom_cache_dir
    if payload.custom_layer_shards_dir:
        settings.custom_layer_shards_dir = payload.custom_layer_shards_dir

    return get_application_settings()

@router.post("/runtime/check", response_model=RuntimeHealthReport)
def check_runtime_environment():
    return dependency_service.inspect_environment()

@router.post("/runtime/repair")
def repair_runtime_environment(background_tasks: BackgroundTasks):
    success, msg = dependency_service.repair_environment()
    if not success:
        raise HTTPException(status_code=500, detail=msg)
    return {"status": "success", "message": msg}
