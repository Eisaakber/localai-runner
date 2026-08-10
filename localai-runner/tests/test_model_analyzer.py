import pytest
from backend.services.model_service import model_service
from backend.services.compatibility_service import compatibility_service
from backend.services.hardware_service import hardware_service

def test_model_disk_calculation():
    res = model_service.analyze_model("Qwen/Qwen3-32B", compression="4bit")
    assert res.model_id == "Qwen/Qwen3-32B"
    assert res.disk_analysis.original_download_gb > 0.0
    assert res.disk_analysis.airllm_transformed_gb > 0.0
    assert res.disk_analysis.recommended_free_space_gb > res.disk_analysis.airllm_transformed_gb

def test_compatibility_eval():
    specs = hardware_service.detect_hardware()
    eval_res = compatibility_service.evaluate_model(
        specs=specs,
        param_count_b=32.0,
        model_size_gb=64.0,
        required_storage_gb=80.0
    )
    assert eval_res.compatibility_level != ""
