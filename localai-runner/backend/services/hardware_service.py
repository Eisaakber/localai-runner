import os
import sys
import platform
import shutil
import subprocess
import psutil
from typing import Dict, Any, Optional
from pydantic import BaseModel
from backend.config.settings import settings

class HardwareSpecs(BaseModel):
    os_name: str
    os_version: str
    cpu_name: str
    cpu_cores: int
    cpu_threads: int
    ram_total_gb: float
    ram_available_gb: float
    gpu_name: str
    gpu_vram_gb: float
    gpu_driver: str
    cuda_available: bool
    cuda_version: Optional[str]
    pytorch_version: str
    python_version: str
    airllm_version: str
    disk_total_gb: float
    disk_free_gb: float

class HardwareService:
    def __init__(self):
        self._cached_specs: Optional[HardwareSpecs] = None

    def detect_hardware(self, force_refresh: bool = False) -> HardwareSpecs:
        if self._cached_specs and not force_refresh:
            # Refresh dynamic fields: ram_available_gb and disk_free_gb
            mem = psutil.virtual_memory()
            disk_info = shutil.disk_usage(settings.get_layer_shards_path())
            self._cached_specs.ram_available_gb = round(mem.available / (1024 ** 3), 2)
            self._cached_specs.disk_free_gb = round(disk_info.free / (1024 ** 3), 2)
            return self._cached_specs

        # Detect OS & CPU
        os_name = platform.system()
        os_version = f"{platform.release()} ({platform.version()})"
        cpu_name = platform.processor() or platform.machine() or "Generic CPU"
        cpu_cores = psutil.cpu_count(logical=False) or 4
        cpu_threads = psutil.cpu_count(logical=True) or 8

        # RAM
        mem = psutil.virtual_memory()
        ram_total_gb = round(mem.total / (1024 ** 3), 2)
        ram_available_gb = round(mem.available / (1024 ** 3), 2)

        # GPU & CUDA via PyTorch & nvidia-smi
        gpu_name = "N/A (CPU Mode)"
        gpu_vram_gb = 0.0
        gpu_driver = "Unknown"
        cuda_available = False
        cuda_version = None
        pytorch_version = "Unknown"

        try:
            import torch
            pytorch_version = torch.__version__
            cuda_available = torch.cuda.is_available()
            if cuda_available:
                gpu_name = torch.cuda.get_device_name(0)
                gpu_vram_bytes = torch.cuda.get_device_properties(0).total_memory
                gpu_vram_gb = round(gpu_vram_bytes / (1024 ** 3), 2)
                cuda_version = torch.version.cuda
        except ImportError:
            pass

        # If torch CUDA is not detected or to get driver version, attempt nvidia-smi
        if os.name == "nt":
            try:
                smi_output = subprocess.check_output(
                    ["nvidia-smi", "--query-gpu=driver_version,gpu_name,memory.total", "--format=csv,noheader,nounits"],
                    creationflags=subprocess.CREATE_NO_WINDOW if hasattr(subprocess, 'CREATE_NO_WINDOW') else 0,
                    text=True,
                    timeout=3
                ).strip()
                if smi_output:
                    parts = [p.strip() for p in smi_output.split(",")]
                    if len(parts) >= 3:
                        gpu_driver = parts[0]
                        if gpu_name == "N/A (CPU Mode)":
                            gpu_name = parts[1]
                        if gpu_vram_gb == 0.0 and parts[2].isdigit():
                            gpu_vram_gb = round(float(parts[2]) / 1024, 2)
            except Exception:
                pass

        # AirLLM version
        airllm_version = settings.AIRLLM_VERSION
        try:
            import airllm
            airllm_version = getattr(airllm, "__version__", settings.AIRLLM_VERSION)
        except ImportError:
            pass

        # Disk
        disk_info = shutil.disk_usage(settings.get_layer_shards_path())
        disk_total_gb = round(disk_info.total / (1024 ** 3), 2)
        disk_free_gb = round(disk_info.free / (1024 ** 3), 2)

        python_version = platform.python_version()

        self._cached_specs = HardwareSpecs(
            os_name=os_name,
            os_version=os_version,
            cpu_name=cpu_name,
            cpu_cores=cpu_cores,
            cpu_threads=cpu_threads,
            ram_total_gb=ram_total_gb,
            ram_available_gb=ram_available_gb,
            gpu_name=gpu_name,
            gpu_vram_gb=gpu_vram_gb,
            gpu_driver=gpu_driver,
            cuda_available=cuda_available,
            cuda_version=cuda_version,
            pytorch_version=pytorch_version,
            python_version=python_version,
            airllm_version=airllm_version,
            disk_total_gb=disk_total_gb,
            disk_free_gb=disk_free_gb
        )
        return self._cached_specs

hardware_service = HardwareService()
