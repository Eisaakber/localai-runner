import pytest
from fastapi import HTTPException
from backend.security.validation import validate_model_id, is_safe_model_file
from backend.security.paths import validate_safe_path
from backend.config.settings import settings

def test_validate_model_id():
    assert validate_model_id("Qwen/Qwen3-32B") == "Qwen/Qwen3-32B"
    with pytest.raises(HTTPException):
        validate_model_id("invalid/model;rm -rf /")

def test_safe_model_file():
    assert is_safe_model_file("model.safetensors") is True
    assert is_safe_model_file("config.json") is True
    assert is_safe_model_file("malicious_script.exe") is False

def test_path_sandboxing():
    safe_target = settings.get_models_path() / "valid_model"
    assert validate_safe_path(str(safe_target)) == safe_target.resolve()
    with pytest.raises(HTTPException):
        validate_safe_path("C:\\Windows\\System32\\cmd.exe")
