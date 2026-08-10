import re
from pathlib import Path
from fastapi import HTTPException

# Regex matching standard Hugging Face model IDs (e.g. Qwen/Qwen3-32B or meta-llama/Llama-3-8B)
HF_MODEL_ID_REGEX = re.compile(r"^[a-zA-Z0-9_\-\.]+/[a-zA-Z0-9_\-\.]+$")

def validate_model_id(model_id: str) -> str:
    """Ensure model ID is valid format or existing directory path."""
    model_id_clean = model_id.strip()
    if not model_id_clean:
        raise HTTPException(status_code=400, detail="Model ID or path cannot be empty.")
    
    # Check if local directory path
    path = Path(model_id_clean)
    if path.is_absolute() and path.exists() and path.is_dir():
        return str(path.resolve())
        
    if not HF_MODEL_ID_REGEX.match(model_id_clean):
        # Allow single segment model names if valid or local subfolder
        if not re.match(r"^[a-zA-Z0-9_\-\.]+$", model_id_clean):
            raise HTTPException(
                status_code=400,
                detail=f"Invalid Hugging Face model ID or path format: '{model_id_clean}'"
            )
            
    return model_id_clean

def sanitize_chat_prompt(prompt: str) -> str:
    """Sanitize prompt text."""
    if not prompt or not prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt cannot be empty.")
    return prompt.strip()

EXECUTABLE_EXTENSIONS = {".exe", ".bat", ".cmd", ".ps1", ".vbs", ".py", ".sh", ".dll", ".so"}

def is_safe_model_file(filename: str) -> bool:
    """Ensure downloaded files do not execute untrusted scripts."""
    ext = Path(filename).suffix.lower()
    if ext in EXECUTABLE_EXTENSIONS and not filename.startswith("config") and not filename.startswith("tokenizer"):
        return False
    return True
