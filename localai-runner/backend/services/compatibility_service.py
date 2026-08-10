from typing import Dict, Any, Optional
from pydantic import BaseModel
from backend.services.hardware_service import HardwareSpecs

class ExperienceEstimation(BaseModel):
    vram_suitability: str
    ram_suitability: str
    storage_suitability: str
    inference_speed_estimate: str
    confidence: str
    compatibility_level: str  # 🟢 Recommended, 🟡 Possible, 🟠 Experimental, 🔴 Not Recommended, 🟡 Compatibility Unknown
    recommendation_reason: str

class CompatibilityService:
    def evaluate_model(
        self,
        specs: HardwareSpecs,
        param_count_b: float,
        model_size_gb: float,
        required_storage_gb: float,
        compression: str = "None",
        model_id: str = ""
    ) -> ExperienceEstimation:
        # AirLLM layer sharding offloads layers to disk
        # Minimum VRAM required for AirLLM is typically 4GB for a single layer computation of 70B models, though 8GB+ is smoother
        
        # Disk Space check
        disk_ok = specs.disk_free_gb >= required_storage_gb
        
        # VRAM assessment
        if specs.gpu_vram_gb >= 12.0:
            vram_suitability = "Optimal VRAM available for single-layer GPU execution"
        elif specs.gpu_vram_gb >= 6.0:
            vram_suitability = "Good VRAM. AirLLM will offload layers smoothly"
        elif specs.gpu_vram_gb >= 3.5:
            vram_suitability = "Limited VRAM (4GB class). AirLLM layer offloading will function"
        elif specs.cuda_available:
            vram_suitability = "Very Low VRAM. Layer execution may hit memory thresholds"
        else:
            vram_suitability = "CPU Mode. Inference will run on CPU RAM without GPU acceleration"

        # System RAM assessment
        # AirLLM streams weights through System RAM to VRAM
        min_ram_req = max(8.0, param_count_b * 0.5) if compression != "None" else max(12.0, param_count_b * 0.8)
        if specs.ram_available_gb >= min_ram_req:
            ram_suitability = "Suitable System RAM for layer streaming"
        elif specs.ram_total_gb >= min_ram_req:
            ram_suitability = "Sufficient Total RAM (close memory margin)"
        else:
            ram_suitability = "System RAM is tight for model parameter streaming"

        # Storage suitability
        if disk_ok:
            storage_suitability = f"Suitable ({specs.disk_free_gb:.1f} GB free >= {required_storage_gb:.1f} GB required)"
        else:
            storage_suitability = f"INSUFFICIENT ({specs.disk_free_gb:.1f} GB free < {required_storage_gb:.1f} GB required)"

        # Speed estimation
        if not specs.cuda_available:
            inference_speed = "Slow (CPU layer offloading)"
        elif compression in ["4bit", "8bit"]:
            inference_speed = "Moderate / Optimized (Quantized AirLLM layers)"
        elif param_count_b > 100:
            inference_speed = "Slow to Moderate (Massive >100B model layer sharding)"
        elif param_count_b > 40:
            inference_speed = "Moderate (30B-70B model via AirLLM)"
        else:
            inference_speed = "Fast to Moderate (<30B model)"

        # Overall level
        if not disk_ok:
            level = "🔴 Not Recommended"
            reason = "Insufficient disk space for layer sharding storage."
        elif param_count_b == 0:
            level = "🟡 Compatibility Unknown"
            reason = "Could not determine model parameter count."
        elif specs.cuda_available and specs.gpu_vram_gb >= 6.0 and disk_ok:
            if param_count_b <= 70:
                level = "🟢 Recommended"
                reason = "Your hardware meets optimal AirLLM layer sharding specs."
            else:
                level = "🟡 Possible"
                reason = "Very large model (>70B). Supported by AirLLM, but expect moderate speed."
        elif specs.cuda_available and specs.gpu_vram_gb >= 3.5:
            level = "🟡 Possible"
            reason = "AirLLM can run this on your GPU with layer offloading."
        else:
            level = "🟠 Experimental"
            reason = "Running in CPU mode or low RAM. Layer loading will be slow."

        return ExperienceEstimation(
            vram_suitability=vram_suitability,
            ram_suitability=ram_suitability,
            storage_suitability=storage_suitability,
            inference_speed_estimate=inference_speed,
            confidence="High" if param_count_b > 0 else "Medium",
            compatibility_level=level,
            recommendation_reason=reason
        )

compatibility_service = CompatibilityService()
