from fastapi import APIRouter
from backend.workers.diagnostics_worker import diagnostics_worker, DiagnosticReport

router = APIRouter(prefix="/api/system", tags=["Diagnostics"])

@router.post("/diagnostics", response_model=DiagnosticReport)
def generate_diagnostics_report():
    return diagnostics_worker.generate_report()
