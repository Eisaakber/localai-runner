import time
import psutil
import threading
from typing import Dict, Any, Optional, Callable
from pydantic import BaseModel
from backend.services.hardware_service import hardware_service

class PerformanceMetrics(BaseModel):
    gpu_utilization_percent: float
    vram_used_gb: float
    vram_total_gb: float
    ram_used_gb: float
    ram_total_gb: float
    cpu_utilization_percent: float
    tokens_per_second: float
    generated_tokens_count: int
    generation_time_seconds: float

class MonitoringService:
    def __init__(self):
        self._running = False
        self._thread: Optional[threading.Thread] = None
        self._ws_callback: Optional[Callable[[Dict[str, Any]], None]] = None

    def set_ws_callback(self, callback: Callable[[Dict[str, Any]], None]):
        self._ws_callback = callback

    def start_monitoring(self, interval_seconds: float = 1.0):
        if self._running:
            return
        self._running = True
        self._thread = threading.Thread(target=self._monitor_loop, args=(interval_seconds,), daemon=True)
        self._thread.start()

    def stop_monitoring(self):
        self._running = False

    def get_current_metrics(self) -> PerformanceMetrics:
        # Hardware specs
        specs = hardware_service.detect_hardware()
        
        # RAM & CPU
        mem = psutil.virtual_memory()
        ram_used = round((mem.total - mem.available) / (1024 ** 3), 2)
        ram_total = specs.ram_total_gb
        cpu_util = psutil.cpu_percent(interval=None)

        # GPU & VRAM
        gpu_util = 0.0
        vram_used = 0.0
        vram_total = specs.gpu_vram_gb

        try:
            import torch
            if torch.cuda.is_available():
                vram_bytes = torch.cuda.memory_allocated(0)
                vram_used = round(vram_bytes / (1024 ** 3), 2)
        except Exception:
            pass

        return PerformanceMetrics(
            gpu_utilization_percent=gpu_util,
            vram_used_gb=vram_used,
            vram_total_gb=vram_total,
            ram_used_gb=ram_used,
            ram_total_gb=ram_total,
            cpu_utilization_percent=cpu_util,
            tokens_per_second=0.0,
            generated_tokens_count=0,
            generation_time_seconds=0.0
        )

    def _monitor_loop(self, interval: float):
        while self._running:
            metrics = self.get_current_metrics()
            if self._ws_callback:
                try:
                    self._ws_callback({
                        "type": "performance_metrics",
                        "metrics": metrics.model_dump()
                    })
                except Exception:
                    pass
            time.sleep(interval)

monitoring_service = MonitoringService()
