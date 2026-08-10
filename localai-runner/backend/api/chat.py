from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from backend.security.validation import sanitize_chat_prompt
from backend.services.airllm_service import airllm_service

router = APIRouter(prefix="/api/chat", tags=["Chat"])

class ChatRequest(BaseModel):
    prompt: str
    max_new_tokens: int = 128
    temperature: float = 0.7
    top_p: float = 0.9

class ChatResponse(BaseModel):
    model_id: str
    response: str

@router.post("", response_model=ChatResponse)
def chat_inference(req: ChatRequest):
    clean_prompt = sanitize_chat_prompt(req.prompt)
    if airllm_service.status != "RUNNING" or not airllm_service.active_model_id:
        raise HTTPException(
            status_code=400,
            detail="No active AirLLM model is loaded. Please load a model from Models or Explore page first."
        )

    response_text = airllm_service.generate(
        prompt=clean_prompt,
        max_new_tokens=req.max_new_tokens,
        temperature=req.temperature,
        top_p=req.top_p
    )

    return ChatResponse(
        model_id=airllm_service.active_model_id,
        response=response_text
    )

@router.post("/stop")
def stop_chat_generation():
    airllm_service.stop_generation()
    return {"status": "stopped"}
