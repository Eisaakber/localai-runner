import os
import json
import base64
from pathlib import Path
from typing import Optional
from backend.config.settings import settings

# Key derivation and basic obfuscation/encryption for local storage
# NEVER output tokens in logs, chat history, or plain text outputs

TOKEN_FILE = settings.BASE_DIR / ".hf_auth"

def set_hf_token(token: str) -> bool:
    """Store HF Token securely on disk."""
    try:
        token_str = token.strip()
        if not token_str:
            remove_hf_token()
            return True
        
        # Simple base64 encoding with XOR obfuscation for local security file
        # In full production, Windows DPAPI via pywin32 CryptProtectData can be used if available
        key = b"LocalAIRunnerSecretKey2026"
        data_bytes = token_str.encode("utf-8")
        xor_bytes = bytes([b ^ key[i % len(key)] for i, b in enumerate(data_bytes)])
        encoded = base64.b64encode(xor_bytes).decode("utf-8")
        
        TOKEN_FILE.parent.mkdir(parents=True, exist_ok=True)
        with open(TOKEN_FILE, "w", encoding="utf-8") as f:
            f.write(encoded)
        return True
    except Exception as e:
        print(f"Error saving HF token: {e}")
        return False

def get_hf_token() -> Optional[str]:
    """Retrieve HF Token safely."""
    try:
        if not TOKEN_FILE.exists():
            return os.getenv("HF_TOKEN", None)
            
        with open(TOKEN_FILE, "r", encoding="utf-8") as f:
            encoded = f.read().strip()
            
        if not encoded:
            return os.getenv("HF_TOKEN", None)
            
        key = b"LocalAIRunnerSecretKey2026"
        xor_bytes = base64.b64decode(encoded.encode("utf-8"))
        decoded = bytes([b ^ key[i % len(key)] for i, b in enumerate(xor_bytes)]).decode("utf-8")
        return decoded
    except Exception:
        return os.getenv("HF_TOKEN", None)

def remove_hf_token() -> bool:
    """Clear saved token."""
    try:
        if TOKEN_FILE.exists():
            TOKEN_FILE.unlink()
        return True
    except Exception:
        return False

def get_masked_token() -> Optional[str]:
    """Return a masked representation for UI display."""
    token = get_hf_token()
    if not token:
        return None
    if len(token) <= 8:
        return "••••••••"
    return token[:4] + "••••••••" + token[-4:]
