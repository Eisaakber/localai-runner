# 🤖 LocalAI Runner (Powered by AirLLM v3.1.0)

<p align="center">
  <img src="https://img.shields.io/badge/AirLLM-v3.1.0-cyan?style=for-the-badge&logo=python" alt="AirLLM Version" />
  <img src="https://img.shields.io/badge/Backend-FastAPI%20(127.0.0.1)-emerald?style=for-the-badge&logo=fastapi" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Frontend-React%20%2B%20Vite%20%2B%20TS-purple?style=for-the-badge&logo=react" alt="React Vite" />
  <img src="https://img.shields.io/badge/Platform-Windows-blue?style=for-the-badge&logo=windows" alt="Windows" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License" />
</p>

**LocalAI Runner** is a open-source desktop application that provides a beautiful **browser-based web interface** backed by a local Python engine powered by **AirLLM v3.1.0** (`lyogavin/airllm`).

AirLLM breaks massive Large Language Models (30B, 70B, 235B+ parameters) into **layer shards** stored on disk and streams them dynamically through GPU VRAM and System RAM during inference. This enables running frontier AI models locally on consumer PCs without requiring expensive enterprise GPUs.

---

## ⚡ GitHub Repository Summary (Copy-Paste for GitHub Description)

> **Short Description:** Local desktop application with a React Web UI and FastAPI backend running massive 30B–235B+ LLMs locally on consumer hardware via AirLLM v3.1.0 layer-sharding.

---

## ⚙️ How It Works

```text
 ┌─────────────────────────────────────────────────────────────┐
 │                     1. USER BROWSER UI                      │
 │      Modern React + Vite + TypeScript + Tailwind CSS        │
 └──────────────────────────────┬──────────────────────────────┘
                                │ HTTP REST & WebSockets (/ws)
 ┌──────────────────────────────▼──────────────────────────────┐
 │                   2. PYTHON FASTAPI ENGINE                  │
 │             Listening strictly on 127.0.0.1:8000            │
 └──────────────────────────────┬──────────────────────────────┘
                                │
 ┌──────────────────────────────▼──────────────────────────────┐
 │                    3. AIRLLM AUTO-MODEL                     │
 │          Layer-by-Layer SSD Offloading & Streaming          │
 └──────────────────────────────┬──────────────────────────────┘
                                │
 ┌──────────────────────────────▼──────────────────────────────┐
 │                  4. LOCAL HARDWARE COMPUTE                  │
 │                 GPU (CUDA) / CPU + RAM                      │
 └─────────────────────────────────────────────────────────────┘
```

1. **Hardware Detection**: Python inspects your PC (CPU, cores, RAM, GPU, VRAM, drivers, CUDA, PyTorch, free disk space).
2. **Model Storage Calculation**: Before downloading, LocalAI Runner computes the exact required space:
   $$\text{Total Storage} = \text{Original Weights} + \text{AirLLM Layer Shards} + \text{Temp Space} + 5\text{ GB Safety Margin}$$
3. **Layer Transformation**: AirLLM decomposes Hugging Face weights into layer-wise shards saved in `%LOCALAPPDATA%\LocalAIRunner\layer_shards\`.
4. **Streaming Local Inference**: During inference, AirLLM streams layers sequentially through VRAM/RAM, discards them after execution, and generates tokens locally without any internet or cloud connection.

---

## 📥 Full Installation & Running Process

### Option 1: Standalone Desktop Application (Easiest — 1 Click)

1. Download `LocalAI Runner.exe` from the **[Releases Page](https://github.com/YOUR_USERNAME/localai-runner/releases)**.
2. Double-click `LocalAI Runner.exe`.
3. The app automatically:
   - Launches the hidden Python backend engine (`127.0.0.1:8000`).
   - Polls health check (`/api/health`).
   - Opens your default web browser to `http://127.0.0.1:8000`.

---

### Option 2: Running from Source Code (For Developers)

#### Step 1: Clone Repository
```bash
git clone https://github.com/YOUR_USERNAME/localai-runner.git
cd localai-runner
```

#### Step 2: Set Up Python Backend Environment
```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment (Windows PowerShell)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

#### Step 3: Set Up & Build React Frontend
```bash
cd frontend
npm install
npm run build
cd ..
```

#### Step 4: Run Application
```bash
python launcher/launcher.py
```
Your browser will open automatically at `http://127.0.0.1:8000`.

---

### Option 3: Building Your Own `.exe` Package

To bundle the application into a standalone Windows executable:

```powershell
.\build_windows.ps1
```
The output executable will be created at `dist\LocalAI Runner.exe`.

---

## 🔥 Key Features Walkthrough

- **Dashboard**: Live machine hardware metrics (GPU VRAM, CPU cores, System RAM, free disk space, PyTorch/AirLLM health).
- **Hugging Face Model Analyzer**: Type any Hugging Face model ID (e.g. `Qwen/Qwen3-32B`, `deepseek-ai/DeepSeek-V3`) or local folder path to analyze layer storage and compatibility before downloading.
- **AirLLM Optimizations**:
  - **Compression**: None, 8-bit, or 4-bit block quantization (using `bitsandbytes`).
  - **Prefetching**: Automatic CPU-to-GPU transfer overlapping.
  - **Delete Original**: Option to remove original HF download files after layer sharding verification.
- **Gated Hugging Face Token Support**: Secure local encrypted storage for accessing gated repositories (e.g., Llama 3, Gemma).
- **Streaming Chat Interface**: Full-featured chat interface with live VRAM/RAM ticker and temperature/token controls.
- **Diagnostics & Repair**: 1-click diagnostic scan and automated environment repair button.

---

## 📊 Recommended Models & VRAM Requirements

AirLLM layer sharding allows running large models on consumer GPUs (e.g. 4GB - 12GB VRAM):

| Model ID | Parameter Count | VRAM Requirement | Architecture |
| :--- | :--- | :--- | :--- |
| `Qwen/Qwen3-32B` | 32B | 4GB+ VRAM via AirLLM | Qwen3 |
| `Qwen/Qwen3-235B-A22B` | 235B (22B Active) | 8GB+ VRAM via AirLLM | MoE |
| `deepseek-ai/DeepSeek-V3` | 671B (37B Active) | 8GB+ VRAM via AirLLM | MoE |
| `meta-llama/Llama-3.1-70B-Instruct` | 70B | 4GB+ VRAM via AirLLM | Llama 3 |
| `mistralai/Mixtral-8x22B-Instruct-v0.1` | 141B | 6GB+ VRAM via AirLLM | Sparse MoE |

---

## 🛡️ Privacy & Security Guarantees

- **100% Localhost Only**: FastAPI listens strictly on `127.0.0.1` (never exposed publicly).
- **No Cloud AI / No Telemetry**: Prompts and responses never leave your machine.
- **Encrypted Token Storage**: Tokens are stored using obfuscated local files.

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for details.
