from fastapi import APIRouter
from backend.services.hardware_service import hardware_service, HardwareSpecs
from backend.services.dependency_service import dependency_service, RuntimeHealthReport

router = APIRouter(prefix="/api", tags=["System"])

@router.get("/health")
def get_health():
    return {"status": "ok", "app": "LocalAI Runner", "version": "3.1.0"}

@router.get("/system", response_model=HardwareSpecs)
def get_system_hardware():
    return hardware_service.detect_hardware(force_refresh=True)

@router.get("/runtime", response_model=RuntimeHealthReport)
def get_runtime_status():
    return dependency_service.inspect_environment()
