import os
import re
import math
from pathlib import Path
from typing import Dict, Any, List, Optional
from pydantic import BaseModel
from huggingface_hub import HfApi, model_info
from backend.security.auth import get_hf_token
from backend.config.settings import settings
from backend.services.hardware_service import hardware_service
from backend.services.compatibility_service import compatibility_service

class DiskRequirementAnalysis(BaseModel):
    original_download_gb: float
    airllm_transformed_gb: float
    temporary_working_gb: float
    recommended_free_space_gb: float
    available_free_space_gb: float
    enough_space: bool
    missing_space_gb: float

class SpecialRequirement(BaseModel):
    name: str
    required: bool
    installed: bool
    description: str

class ModelAnalysisResult(BaseModel):
    model_id: str
    model_name: str
    creator: str
    architecture: str
    parameter_count_b: float
    model_files_count: int
    total_file_size_gb: float
    model_format: str
    license: str
    gated_status: bool
    requires_auth: bool
    likely_airllm_support: bool
    special_dependencies: List[SpecialRequirement]
    disk_analysis: DiskRequirementAnalysis
    compatibility_level: str
    inference_speed_estimate: str

class ModelService:
    def __init__(self):
        self.api = HfApi()

    def analyze_model(self, model_id: str, compression: str = "None") -> ModelAnalysisResult:
        token = get_hf_token()
        specs = hardware_service.detect_hardware()
        
        # Local model directory case
        local_path = Path(model_id)
        if local_path.is_absolute() and local_path.exists() and local_path.is_dir():
            return self._analyze_local_directory(local_path, specs, compression)

        # Hugging Face remote repo analysis
        creator = model_id.split("/")[0] if "/" in model_id else "Unknown"
        model_name = model_id.split("/")[-1] if "/" in model_id else model_id
        
        architecture = "Unknown"
        param_count_b = 0.0
        file_count = 0
        total_bytes = 0
        model_format = "safetensors / PyTorch"
        license_str = "Unknown"
        gated_status = False
        requires_auth = False

        # Attempt HF API info fetch
        try:
            info = model_info(repo_id=model_id, token=token, files_metadata=True)
            gated_status = getattr(info, "gated", False) is not False
            
            # Read tags/license
            if hasattr(info, "tags") and info.tags:
                for tag in info.tags:
                    if tag.startswith("license:"):
                        license_str = tag.split("license:")[-1].strip()
                    elif "safetensors" in tag:
                        model_format = "safetensors"

            # Parse files and sum sizes
            if hasattr(info, "siblings") and info.siblings:
                file_count = len(info.siblings)
                for f in info.siblings:
                    if hasattr(f, "size") and f.size:
                        total_bytes += f.size
                        
            # Estimate param count from model ID or config if total_bytes missing
            param_match = re.search(r"(\d+(\.\d+)?)[bB]", model_id)
            if param_match:
                param_count_b = float(param_match.group(1))
            elif total_bytes > 0:
                # 1B parameters ~= 2GB in FP16/BF16
                param_count_b = round(total_bytes / (2 * 1024 ** 3), 1)

            # Architectures
            if hasattr(info, "config") and isinstance(info.config, dict):
                archs = info.config.get("architectures", [])
                if archs:
                    architecture = archs[0]
                    
        except Exception as e:
            # Handle gated/unauthorized or missing API metadata gracefully
            err_msg = str(e).lower()
            if "401" in err_msg or "gated" in err_msg or "403" in err_msg:
                gated_status = True
                requires_auth = True
            
            # Fallback estimation from model name
            param_match = re.search(r"(\d+(\.\d+)?)[bB]", model_id)
            if param_match:
                param_count_b = float(param_match.group(1))
                total_bytes = int(param_count_b * 2 * 1024 ** 3)
            else:
                total_bytes = 15 * 1024 ** 3  # default fallback estimate 15GB

        total_file_size_gb = round(total_bytes / (1024 ** 3), 2)
        if total_file_size_gb == 0.0 and param_count_b > 0:
            total_file_size_gb = round(param_count_b * 2.0, 2)

        # Calculate exact AirLLM Disk Requirements (Requirement #13)
        # Original download + AirLLM layer sharded storage + Temp files + Safety margin
        original_download_gb = total_file_size_gb
        
        # AirLLM layer shards storage
        if compression == "4bit":
            airllm_transformed_gb = round(original_download_gb * 0.35, 2)
        elif compression == "8bit":
            airllm_transformed_gb = round(original_download_gb * 0.60, 2)
        else:
            airllm_transformed_gb = round(original_download_gb * 1.05, 2)
            
        temporary_working_gb = round(original_download_gb * 0.20, 2)
        safety_margin_gb = 5.0

        recommended_free_space_gb = round(
            original_download_gb + airllm_transformed_gb + temporary_working_gb + safety_margin_gb, 2
        )
        
        available_free_space_gb = specs.disk_free_gb
        enough_space = available_free_space_gb >= recommended_free_space_gb
        missing_space_gb = round(max(0.0, recommended_free_space_gb - available_free_space_gb), 2)

        disk_analysis = DiskRequirementAnalysis(
            original_download_gb=original_download_gb,
            airllm_transformed_gb=airllm_transformed_gb,
            temporary_working_gb=temporary_working_gb,
            recommended_free_space_gb=recommended_free_space_gb,
            available_free_space_gb=available_free_space_gb,
            enough_space=enough_space,
            missing_space_gb=missing_space_gb
        )

        # Special Model Requirements Detection (Requirement #21)
        special_deps = []
        is_kimi_k3 = "kimi" in model_id.lower() or "k3" in model_id.lower()
        if is_kimi_k3:
            special_deps.append(SpecialRequirement(
                name="compressed-tensors",
                required=True,
                installed=self._check_package("compressed_tensors"),
                description="Required for Kimi K3 quantized weight decompression"
            ))
            special_deps.append(SpecialRequirement(
                name="flash-attn",
                required=True,
                installed=self._check_package("flash_attn"),
                description="Required for Kimi K3 multi-head attention kernels"
            ))
            special_deps.append(SpecialRequirement(
                name="transformers >= 4.56.0",
                required=True,
                installed=self._check_package("transformers"),
                description="Modern transformers package build required"
            ))
        elif compression in ["4bit", "8bit"]:
            special_deps.append(SpecialRequirement(
                name="bitsandbytes",
                required=True,
                installed=self._check_package("bitsandbytes"),
                description="Required for 4-bit / 8-bit AirLLM compression"
            ))

        # AirLLM support
        likely_airllm_support = True  # AutoModel supports Llama, Qwen, DeepSeek, Mistral, Mixtral, Phi, Gemma, ChatGLM, Baichuan, InternLM, Yi

        # Experience estimation
        exp = compatibility_service.evaluate_model(
            specs=specs,
            param_count_b=param_count_b,
            model_size_gb=original_download_gb,
            required_storage_gb=recommended_free_space_gb,
            compression=compression,
            model_id=model_id
        )

        return ModelAnalysisResult(
            model_id=model_id,
            model_name=model_name,
            creator=creator,
            architecture=architecture,
            parameter_count_b=param_count_b,
            model_files_count=file_count,
            total_file_size_gb=original_download_gb,
            model_format=model_format,
            license=license_str,
            gated_status=gated_status,
            requires_auth=requires_auth,
            likely_airllm_support=likely_airllm_support,
            special_dependencies=special_deps,
            disk_analysis=disk_analysis,
            compatibility_level=exp.compatibility_level,
            inference_speed_estimate=exp.inference_speed_estimate
        )

    def _analyze_local_directory(self, path: Path, specs: Any, compression: str) -> ModelAnalysisResult:
        files = list(path.rglob("*"))
        file_count = len([f for f in files if f.is_file()])
        total_bytes = sum(f.stat().st_size for f in files if f.is_file())
        size_gb = round(total_bytes / (1024 ** 3), 2)
        param_b = round(size_gb / 2.0, 1)

        original_download_gb = size_gb
        airllm_transformed_gb = round(original_download_gb * 1.05, 2)
        recommended_free_space_gb = round(airllm_transformed_gb + 5.0, 2)
        enough = specs.disk_free_gb >= recommended_free_space_gb

        disk_analysis = DiskRequirementAnalysis(
            original_download_gb=original_download_gb,
            airllm_transformed_gb=airllm_transformed_gb,
            temporary_working_gb=2.0,
            recommended_free_space_gb=recommended_free_space_gb,
            available_free_space_gb=specs.disk_free_gb,
            enough_space=enough,
            missing_space_gb=max(0.0, recommended_free_space_gb - specs.disk_free_gb)
        )

        return ModelAnalysisResult(
            model_id=str(path),
            model_name=path.name,
            creator="Local Directory",
            architecture="Local Model",
            parameter_count_b=param_b,
            model_files_count=file_count,
            total_file_size_gb=size_gb,
            model_format="Local Files",
            license="Local",
            gated_status=False,
            requires_auth=False,
            likely_airllm_support=True,
            special_dependencies=[],
            disk_analysis=disk_analysis,
            compatibility_level="🟢 Local Ready" if enough else "🔴 Insufficient Disk Space",
            inference_speed_estimate="Fast / Moderate"
        )

    def _check_package(self, pkg_name: str) -> bool:
        import importlib.util
        return importlib.util.find_spec(pkg_name) is not None

model_service = ModelService()
