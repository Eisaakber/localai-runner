import sys
import os
import subprocess
import importlib.util
from typing import Dict, Any, List
from pydantic import BaseModel
from backend.config.settings import settings

class DependencyStatus(BaseModel):
    name: str
    installed: bool
    version: str
    required_by: str = "Core Application"
    notes: str = ""

class RuntimeHealthReport(BaseModel):
    python_version: str
    pytorch_version: str
    cuda_available: bool
    airllm_version: str
    dependencies: List[DependencyStatus]
    all_healthy: bool
    repair_needed: bool

class DependencyService:
    def check_dependency(self, package_name: str, import_name: str = None) -> tuple[bool, str]:
        mod_name = import_name or package_name
        try:
            spec = importlib.util.find_spec(mod_name)
            if spec is None:
                return False, "Not Installed"
            mod = importlib.import_module(mod_name)
            ver = getattr(mod, "__version__", "Installed")
            return True, str(ver)
        except Exception as e:
            return False, f"Error: {str(e)}"

    def inspect_environment(self, model_requirements: List[str] = None) -> RuntimeHealthReport:
        deps = []
        
        # PyTorch
        pt_installed, pt_ver = self.check_dependency("torch")
        deps.append(DependencyStatus(
            name="PyTorch",
            installed=pt_installed,
            version=pt_ver,
            required_by="Core Engine",
            notes="Required for tensor operations"
        ))

        # AirLLM
        air_installed, air_ver = self.check_dependency("airllm")
        deps.append(DependencyStatus(
            name="AirLLM",
            installed=air_installed,
            version=air_ver,
            required_by="Layer Shard Engine",
            notes=f"Target version v{settings.AIRLLM_VERSION}"
        ))

        # Transformers
        tf_installed, tf_ver = self.check_dependency("transformers")
        deps.append(DependencyStatus(
            name="Transformers",
            installed=tf_installed,
            version=tf_ver,
            required_by="Tokenizer & Model Specs"
        ))

        # bitsandbytes
        bnb_installed, bnb_ver = self.check_dependency("bitsandbytes")
        deps.append(DependencyStatus(
            name="bitsandbytes",
            installed=bnb_installed,
            version=bnb_ver,
            required_by="Quantization (4bit / 8bit)",
            notes="Required if 4-bit or 8-bit compression is selected"
        ))

        # flash-attn
        fa_installed, fa_ver = self.check_dependency("flash-attn", "flash_attn")
        deps.append(DependencyStatus(
            name="flash-attn",
            installed=fa_installed,
            version=fa_ver,
            required_by="Special Models (e.g. Kimi K3)",
            notes="Accelerated attention kernels"
        ))

        # compressed-tensors
        ct_installed, ct_ver = self.check_dependency("compressed-tensors", "compressed_tensors")
        deps.append(DependencyStatus(
            name="compressed-tensors",
            installed=ct_installed,
            version=ct_ver,
            required_by="Special Models (e.g. Kimi K3)"
        ))

        cuda_avail = False
        try:
            import torch
            cuda_avail = torch.cuda.is_available()
        except Exception:
            pass

        all_healthy = pt_installed and air_installed and tf_installed
        repair_needed = not all_healthy

        return RuntimeHealthReport(
            python_version=sys.version.split()[0],
            pytorch_version=pt_ver,
            cuda_available=cuda_avail,
            airllm_version=air_ver,
            dependencies=deps,
            all_healthy=all_healthy,
            repair_needed=repair_needed
        )

    def repair_environment(self, targets: List[str] = None) -> tuple[bool, str]:
        """Run pip install inside current environment to repair dependencies."""
        if targets is None:
            targets = ["airllm==3.1.0", "transformers", "accelerate", "pydantic", "psutil", "huggingface_hub"]

        try:
            cmd = [sys.executable, "-m", "pip", "install"] + targets
            res = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                check=True,
                creationflags=subprocess.CREATE_NO_WINDOW if hasattr(subprocess, 'CREATE_NO_WINDOW') else 0
            )
            return True, f"Environment successfully repaired:\n{res.stdout}"
        except subprocess.CalledProcessError as e:
            return False, f"Failed to install dependencies: {e.stderr}"

dependency_service = DependencyService()
