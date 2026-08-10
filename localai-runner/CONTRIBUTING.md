# Contributing to LocalAI Runner

Thank you for your interest in contributing to **LocalAI Runner**! We welcome community contributions to make local LLM inference accessible to everyone.

## Development Setup

### 1. Prerequisites
- **Python 3.10 - 3.14**
- **Node.js 18+** and `npm`
- **Git**
- **NVIDIA GPU** with CUDA drivers (optional, CPU mode supported)

### 2. Clone Repository
```bash
git clone https://github.com/YOUR_USERNAME/localai-runner.git
cd localai-runner
```

### 3. Backend Setup
```bash
python -m venv venv
venv\Scripts\activate  # Windows PowerShell/CMD
pip install -r requirements.txt
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://127.0.0.1:5173` to access the Vite dev server with proxy enabled to `127.0.0.1:8000`.

### 5. Running Tests
```bash
python -m pytest tests/
cd frontend && npm run build
```

## Creating Pull Requests
1. Fork the repo and create a feature branch (`git checkout -b feature/amazing-feature`).
2. Commit your changes (`git commit -m 'Add amazing feature'`).
3. Push to your branch (`git push origin feature/amazing-feature`).
4. Open a Pull Request on GitHub.
