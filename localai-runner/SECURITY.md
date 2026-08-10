# Security Policy

## Security Model

**LocalAI Runner** is designed as a privacy-first, 100% local AI desktop application.

1. **Localhost Restriction**: The FastAPI backend listens exclusively on `127.0.0.1:8000` (loopback interface) by default and does not expose ports to the local network unless explicitly toggled in advanced settings.
2. **Credential Safety**: Hugging Face access tokens (`hf_...`) are stored in local encrypted files on your machine. They are never exposed in UI source code, WebSocket broadcasts, telemetry, or diagnostic export logs.
3. **No External Inference**: All model weights are downloaded directly from Hugging Face and executed locally on your GPU/CPU via AirLLM and PyTorch. No chat prompts or responses are sent to external cloud servers.
4. **Input Validation**: Model repository IDs and local paths are strictly sanitized to prevent shell injection or unauthorized file access outside configured directories.

## Reporting a Vulnerability

If you discover a potential security vulnerability in LocalAI Runner, please do not open a public GitHub issue. Instead, email security disclosures to `security@localairunner.org` or send a direct message on GitHub. We will address and patch the issue promptly.
