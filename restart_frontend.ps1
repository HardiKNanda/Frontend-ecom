# Restart Frontend with Cache Clear

Write-Host "=== Restarting Frontend ===" -ForegroundColor Cyan
Write-Host ""

# Stop frontend
Write-Host "Step 1: Stopping frontend..." -ForegroundColor Yellow
$process = Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique

if ($process) {
    Write-Host "  Found process on port 3001 (PID: $process)" -ForegroundColor Gray
    Stop-Process -Id $process -Force -ErrorAction SilentlyContinue
    Write-Host "  [OK] Frontend stopped" -ForegroundColor Green
    Start-Sleep -Seconds 3
} else {
    Write-Host "  Frontend is not running" -ForegroundColor Gray
}

# Clear cache
Write-Host ""
Write-Host "Step 2: Clearing cache..." -ForegroundColor Yellow
$cachePath = "node_modules/.cache"
if (Test-Path $cachePath) {
    Remove-Item -Path $cachePath -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "  [OK] Cache cleared" -ForegroundColor Green
} else {
    Write-Host "  No cache to clear" -ForegroundColor Gray
}

# Start frontend
Write-Host ""
Write-Host "Step 3: Starting frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; Write-Host 'Starting React App...' -ForegroundColor Cyan; npm start"

Write-Host "  [OK] Frontend is starting..." -ForegroundColor Green
Write-Host ""
Write-Host "Waiting for frontend to start..." -ForegroundColor Cyan
Start-Sleep -Seconds 15

# Check if started
$portCheck = Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue
if ($portCheck) {
    Write-Host "[OK] Frontend is running on port 3001!" -ForegroundColor Green
} else {
    Write-Host "[!] Frontend is still starting (may need more time)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Frontend Restarted ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Open: http://localhost:3001" -ForegroundColor Yellow
Write-Host ""
Write-Host "Test login with:" -ForegroundColor Yellow
Write-Host "  Email: admin@urbanwear.com" -ForegroundColor White
Write-Host "  Password: admin123" -ForegroundColor White
Write-Host ""
Write-Host "IMPORTANT: Clear browser cache!" -ForegroundColor Red
Write-Host "  1. Open DevTools (F12)" -ForegroundColor White
Write-Host "  2. Right-click refresh button" -ForegroundColor White
Write-Host "  3. Select 'Empty Cache and Hard Reload'" -ForegroundColor White
Write-Host ""
