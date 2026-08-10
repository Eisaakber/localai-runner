import pytest
from backend.services.hardware_service import hardware_service

def test_hardware_detection():
    specs = hardware_service.detect_hardware(force_refresh=True)
    assert specs.os_name != ""
    assert specs.cpu_cores > 0
    assert specs.ram_total_gb > 0.0
    assert specs.disk_total_gb > 0.0
    assert specs.airllm_version != ""
