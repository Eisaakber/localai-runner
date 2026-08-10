import os
import sys
import platform
import shutil
from typing import Dict, Any
from pydantic import BaseModel
from backend.config.settings import settings
from backend.services.hardware_service import hardware_service
from backend.services.dependency_service import dependency_service
from backend.security.auth import get_hf_token

class DiagnosticReport(BaseModel):
    timestamp: str
    os_info: str
    cpu_info: str
    ram_info: str
    gpu_info: str
    vram_info: str
    driver_info: str
    cuda_info: str
    python_info: str
    pytorch_info: str
    airllm_info: str
    transformers_info: str
    bitsandbytes_info: str
    flash_attn_info: str
    compressed_tensors_info: str
    storage_info: str
    hf_connectivity: bool
    installed_models: list[str]
    layer_shards_location: str

class DiagnosticsWorker:
    def generate_report(self) -> DiagnosticReport:
        import time
        specs = hardware_service.detect_hardware(force_refresh=True)
        dep_report = dependency_service.inspect_environment()

        dep_map = {d.name: f"{d.version} ({'Installed' if d.installed else 'Missing'})" for d in dep_report.dependencies}

        # Installed models check
        models_path = settings.get_models_path()
        installed = []
        if models_path.exists():
            installed = [d.name.replace("--", "/") for d in models_path.iterdir() if d.is_dir()]

        # HF connectivity check
        hf_ok = False
        try:
            import urllib.request
            req = urllib.request.urlopen("https://huggingface.co/api/models", timeout=3)
            hf_ok = (req.status == 200)
        except Exception:
            hf_ok = False

        return DiagnosticReport(
            timestamp=time.strftime("%Y-%m-%d %H:%M:%S"),
            os_info=f"{specs.os_name} {specs.os_version}",
            cpu_info=f"{specs.cpu_name} ({specs.cpu_cores} Cores / {specs.cpu_threads} Threads)",
            ram_info=f"{specs.ram_available_gb} GB Available / {specs.ram_total_gb} GB Total",
            gpu_info=specs.gpu_name,
            vram_info=f"{specs.gpu_vram_gb} GB",
            driver_info=specs.gpu_driver,
            cuda_info=f"Available ({specs.cuda_version})" if specs.cuda_available else "Not Available",
            python_info=specs.python_version,
            pytorch_info=specs.pytorch_version,
            airllm_info=specs.airllm_version,
            transformers_info=dep_map.get("Transformers", "Unknown"),
            bitsandbytes_info=dep_map.get("bitsandbytes", "Unknown"),
            flash_attn_info=dep_map.get("flash-attn", "Unknown"),
            compressed_tensors_info=dep_map.get("compressed-tensors", "Unknown"),
            storage_info=f"{specs.disk_free_gb} GB Free / {specs.disk_total_gb} GB Total",
            hf_connectivity=hf_ok,
            installed_models=installed,
            layer_shards_location=str(settings.get_layer_shards_path())
        )

diagnostics_worker = DiagnosticsWorker()
