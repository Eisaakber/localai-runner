import os
import sys
import time
import shutil
import logging
import threading
from pathlib import Path
from typing import Dict, Any, Optional, Callable, List
from pydantic import BaseModel
from backend.config.settings import settings
from backend.security.auth import get_hf_token
from backend.services.hardware_service import hardware_service

logger = logging.getLogger("AirLLMService")

class ModelStatusResponse(BaseModel):
    model_id: Optional[str]
    status: str  # STOPPED, DOWNLOADING, VERIFYING, TRANSFORMING, READY, LOADING, RUNNING, UNLOADING
    backend: str = "airllm"
    airllm_version: str = settings.AIRLLM_VERSION
    compression: str = "None"
    prefetching: str = "Automatic"
    device: str = "cuda"
    current_layer: int = 0
    total_layers: int = 0
    error: Optional[str] = None

class AirLLMService:
    def __init__(self):
        self.active_model_id: Optional[str] = None
        self.active_model_instance: Any = None
        self.status: str = "STOPPED"
        self.compression: str = settings.DEFAULT_COMPRESSION
        self.prefetching: str = settings.DEFAULT_PREFETCHING
        self.profiling_mode: bool = settings.PROFILING_MODE
        self.delete_original: bool = settings.DELETE_ORIGINAL_MODEL
        self.current_layer: int = 0
        self.total_layers: int = 0
        self.last_error: Optional[str] = None
        self._stop_generation_flag: bool = False
        self._lock = threading.Lock()
        self._ws_callback: Optional[Callable[[Dict[str, Any]], None]] = None

    def set_ws_callback(self, callback: Callable[[Dict[str, Any]], None]):
        self._ws_callback = callback

    def _notify(self, event_data: Dict[str, Any]):
        if self._ws_callback:
            try:
                self._ws_callback(event_data)
            except Exception:
                pass

    def get_status(self) -> ModelStatusResponse:
        specs = hardware_service.detect_hardware()
        device = "cuda" if specs.cuda_available else "cpu"
        return ModelStatusResponse(
            model_id=self.active_model_id,
            status=self.status,
            compression=self.compression,
            prefetching=self.prefetching,
            device=device,
            current_layer=self.current_layer,
            total_layers=self.total_layers,
            error=self.last_error
        )

    def prepare_and_load_model(
        self,
        model_id: str,
        compression: Optional[str] = None,
        prefetching: Optional[str] = None,
        delete_original: Optional[str] = None
    ) -> bool:
        with self._lock:
            if self.active_model_instance and self.active_model_id == model_id:
                self.status = "RUNNING"
                return True

            # Unload existing model first if loaded
            if self.active_model_instance:
                self._unload_model_internal()

            self.active_model_id = model_id
            self.compression = compression or settings.DEFAULT_COMPRESSION
            self.prefetching = prefetching or settings.DEFAULT_PREFETCHING
            if delete_original is not None:
                self.delete_original = (delete_original.lower() == "true" or delete_original is True)
            self.last_error = None

            # Phase 1: VERIFYING
            self.status = "VERIFYING"
            self._notify({
                "type": "model_status",
                "status": "VERIFYING",
                "model_id": model_id,
                "message": "Verifying model repository and environment..."
            })

            # Check hardware & device
            specs = hardware_service.detect_hardware()
            device_mode = "cuda" if specs.cuda_available else "cpu"

            # Phase 2: TRANSFORMING / LAYER SHARDING
            self.status = "TRANSFORMING"
            shards_path = str(settings.get_layer_shards_path() / model_id.replace("/", "--"))
            self._notify({
                "type": "layer_sharding",
                "status": "TRANSFORMING",
                "model_id": model_id,
                "shards_path": shards_path,
                "message": "Decomposing model into layer shards..."
            })

            # Prepare AirLLM AutoModel arguments
            token = get_hf_token()
            kwargs: Dict[str, Any] = {
                "layer_shards_saving_path": shards_path,
                "profiling_mode": self.profiling_mode,
            }

            if self.compression in ["4bit", "8bit"]:
                kwargs["compression"] = self.compression

            if self.prefetching == "Enabled":
                kwargs["prefetching"] = True
            elif self.prefetching == "Disabled":
                kwargs["prefetching"] = False

            if self.delete_original:
                kwargs["delete_original"] = True

            if token:
                kwargs["hf_token"] = token

            # Phase 3: LOADING
            self.status = "LOADING"
            self._notify({
                "type": "model_status",
                "status": "LOADING",
                "model_id": model_id,
                "message": f"Loading AirLLM AutoModel on {device_mode.upper()}..."
            })

            try:
                # Primary AirLLM Integration API
                from airllm import AutoModel

                logger.info(f"Loading AirLLM AutoModel for {model_id} with kwargs: {kwargs}")
                model = AutoModel.from_pretrained(model_id, **kwargs)
                
                self.active_model_instance = model
                self.status = "RUNNING"
                
                self._notify({
                    "type": "model_status",
                    "status": "RUNNING",
                    "model_id": model_id,
                    "message": "AirLLM model successfully transformed and loaded!"
                })
                return True

            except Exception as e:
                self.status = "STOPPED"
                err_str = str(e)
                logger.error(f"AirLLM AutoModel load error: {err_str}")

                # Friendly troubleshooting based on AirLLM FAQ
                if "SafetensorError" in err_str or "MetadataIncompleteBuffer" in err_str:
                    friendly_msg = (
                        "Safetensor MetadataIncompleteBuffer Error: The model transformation "
                        "may have run out of disk space during layer sharding. Please check free space "
                        "on your layer shard drive or Hugging Face cache."
                    )
                elif "401" in err_str or "Unauthorized" in err_str or "gated" in err_str.lower():
                    friendly_msg = (
                        "Hugging Face 401 Error: This model is gated or requires authentication. "
                        "Please configure a valid Hugging Face Token in Settings."
                    )
                elif "Wrong model class" in err_str:
                    friendly_msg = (
                        "Model Class Error: AirLLM AutoModel could not resolve this model architecture automatically."
                    )
                else:
                    friendly_msg = f"AirLLM Model Error: {err_str}"

                self.last_error = friendly_msg
                self._notify({
                    "type": "error",
                    "model_id": model_id,
                    "message": friendly_msg
                })
                return False

    def generate(
        self,
        prompt: str,
        max_new_tokens: int = 128,
        temperature: float = 0.7,
        top_p: float = 0.9
    ) -> str:
        if not self.active_model_instance or self.status != "RUNNING":
            raise RuntimeError("No active AirLLM model is loaded.")

        self._stop_generation_flag = False
        model = self.active_model_instance

        # Hardware & device determination
        specs = hardware_service.detect_hardware()
        use_cuda = specs.cuda_available

        self._notify({
            "type": "generation_start",
            "model_id": self.active_model_id,
            "prompt": prompt
        })

        try:
            # Tokenize input using model.tokenizer
            input_text = [prompt]
            
            # Safe tokenization handling missing padding token
            input_tokens = model.tokenizer(
                input_text,
                return_tensors="pt",
                return_attention_mask=False,
                truncation=True,
                max_length=2048,
                padding=False
            )

            input_ids = input_tokens['input_ids']
            if use_cuda:
                input_ids = input_ids.cuda()

            # Execute generation
            generation_output = model.generate(
                input_ids,
                max_new_tokens=max_new_tokens,
                use_cache=True,
                return_dict_in_generate=True
            )

            # Decode output sequence
            output_text = model.tokenizer.decode(generation_output.sequences[0], skip_special_tokens=True)
            
            # Extract generated response (strip original prompt if repeated)
            if output_text.startswith(prompt):
                response_text = output_text[len(prompt):].strip()
            else:
                response_text = output_text.strip()

            self._notify({
                "type": "generation_complete",
                "model_id": self.active_model_id,
                "text": response_text
            })

            return response_text

        except Exception as e:
            err_msg = str(e)
            logger.error(f"Generation error: {err_msg}")
            
            if "pad_token" in err_msg.lower() or "padding" in err_msg.lower():
                err_msg += " (Tokenizer padding error detected. Ensure padding=False is used)."
                
            self._notify({
                "type": "error",
                "model_id": self.active_model_id,
                "message": f"Generation failed: {err_msg}"
            })
            raise RuntimeError(err_msg)

    def stop_generation(self):
        self._stop_generation_flag = True

    def unload_model(self) -> bool:
        with self._lock:
            return self._unload_model_internal()

    def _unload_model_internal(self) -> bool:
        self.status = "UNLOADING"
        self._notify({
            "type": "model_status",
            "status": "UNLOADING",
            "model_id": self.active_model_id,
            "message": "Unloading AirLLM model from memory..."
        })

        self.active_model_instance = None
        self.active_model_id = None
        
        # Clear CUDA cache if PyTorch available
        try:
            import torch
            if torch.cuda.is_available():
                torch.cuda.empty_cache()
        except Exception:
            pass

        self.status = "STOPPED"
        self._notify({
            "type": "model_status",
            "status": "STOPPED",
            "message": "Model unloaded."
        })
        return True

airllm_service = AirLLMService()
