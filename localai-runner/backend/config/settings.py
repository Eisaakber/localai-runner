import os
from pathlib import Path
from typing import Optional, Literal
from pydantic import BaseModel
try:
    from pydantic_settings import BaseSettings
except ImportError:
    from pydantic import BaseModel as BaseSettings

class AppSettings(BaseSettings):
    # System & Server
    APP_NAME: str = "LocalAI Runner"
    VERSION: str = "3.1.0"
    HOST: str = "127.0.0.1"
    PORT: int = 8000
    ALLOW_LAN_ACCESS: bool = False
    DEBUG: bool = False

    # AirLLM Defaults
    AIRLLM_VERSION: str = "3.1.0"
    DEFAULT_COMPRESSION: Literal["None", "8bit", "4bit"] = "None"
    DEFAULT_PREFETCHING: Literal["Automatic", "Enabled", "Disabled"] = "Automatic"
    PROFILING_MODE: bool = False
    DELETE_ORIGINAL_MODEL: bool = False
    OFFLINE_MODE: bool = False

    # Directories under %LOCALAPPDATA%\LocalAIRunner
    BASE_DIR: Path = Path(os.getenv("LOCALAPPDATA", os.path.expanduser("~"))) / "LocalAIRunner"
    
    @property
    def MODELS_DIR(self) -> Path:
        p = self.BASE_DIR / "models"
        p.mkdir(parents=True, exist_ok=True)
        return p

    @property
    def CACHE_DIR(self) -> Path:
        p = self.BASE_DIR / "cache"
        p.mkdir(parents=True, exist_ok=True)
        return p

    @property
    def LAYER_SHARDS_DIR(self) -> Path:
        p = self.BASE_DIR / "layer_shards"
        p.mkdir(parents=True, exist_ok=True)
        return p

    @property
    def RUNTIME_DIR(self) -> Path:
        p = self.BASE_DIR / "runtime"
        p.mkdir(parents=True, exist_ok=True)
        return p

    @property
    def LOGS_DIR(self) -> Path:
        p = self.BASE_DIR / "logs"
        p.mkdir(parents=True, exist_ok=True)
        return p

    # Custom override paths (editable via settings UI)
    custom_models_dir: Optional[str] = None
    custom_cache_dir: Optional[str] = None
    custom_layer_shards_dir: Optional[str] = None

    def get_models_path(self) -> Path:
        if self.custom_models_dir:
            p = Path(self.custom_models_dir)
            p.mkdir(parents=True, exist_ok=True)
            return p
        return self.MODELS_DIR

    def get_cache_path(self) -> Path:
        if self.custom_cache_dir:
            p = Path(self.custom_cache_dir)
            p.mkdir(parents=True, exist_ok=True)
            return p
        return self.CACHE_DIR

    def get_layer_shards_path(self) -> Path:
        if self.custom_layer_shards_dir:
            p = Path(self.custom_layer_shards_dir)
            p.mkdir(parents=True, exist_ok=True)
            return p
        return self.LAYER_SHARDS_DIR

    class Config:
        env_prefix = "LOCALAI_"
        extra = "ignore"

settings = AppSettings()
