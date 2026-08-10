# Build script for LocalAI Runner on Windows
$ErrorActionPreference = "Stop"

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " Building LocalAI Runner — Windows Executable " -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

$ROOT_DIR = Get-Location

# Step 1: Build React Frontend
Write-Host "`n[Step 1/3] Building Vite React Frontend..." -ForegroundColor Yellow
Set-Location "$ROOT_DIR\frontend"
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Gray
    npm install --no-audit
}
npm run build

# Step 2: Install PyInstaller if missing
Write-Host "`n[Step 2/3] Checking PyInstaller setup..." -ForegroundColor Yellow
Set-Location "$ROOT_DIR"
pip install pyinstaller --quiet

# Step 3: Bundle Executable
Write-Host "`n[Step 3/3] Packaging Python Backend & Launcher into Executable..." -ForegroundColor Yellow
pyinstaller --noconfirm --onefile --windowed `
    --name "LocalAI Runner" `
    --add-data "frontend/dist;frontend/dist" `
    --add-data "backend;backend fontend" `
    launcher/launcher.py

Write-Host "`n[SUCCESS] LocalAI Runner executable built at: dist\LocalAI Runner.exe" -ForegroundColor Green
