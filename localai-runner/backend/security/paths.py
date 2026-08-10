import os
from pathlib import Path
from fastapi import HTTPException
from backend.config.settings import settings

def is_relative_to(path: Path, base: Path) -> bool:
    try:
        path.resolve().relative_to(base.resolve())
        return True
    except ValueError:
        return False

def validate_safe_path(target_path: str, allowed_bases: list[Path] = None) -> Path:
    """Check that path target is within allowed application directories."""
    resolved = Path(target_path).resolve()
    
    if allowed_bases is None:
        allowed_bases = [
            settings.get_models_path(),
            settings.get_cache_path(),
            settings.get_layer_shards_path(),
            settings.BASE_DIR
        ]
        
    for base in allowed_bases:
        if is_relative_to(resolved, base):
            return resolved
            
    raise HTTPException(
        status_code=403,
        detail=f"Access denied. Path '{target_path}' is outside permitted directory locations."
    )
