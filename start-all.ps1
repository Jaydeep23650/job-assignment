# PowerShell script to start all services for Artha Job Board

Write-Host "🚀 Starting Artha Job Board Services..." -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running (for Redis)
Write-Host "Checking Docker Redis..." -ForegroundColor Yellow
$redisRunning = docker ps --filter "name=artha-redis" --format "{{.Names}}" 2>$null
if ($redisRunning -notlike "*artha-redis*") {
    Write-Host "Starting Redis with Docker..." -ForegroundColor Yellow
    docker-compose up -d redis
    Start-Sleep -Seconds 3
} else {
    Write-Host "✅ Redis already running" -ForegroundColor Green
}

# Check if services are already running
$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "⚠️  Node processes detected. Stopping existing processes..." -ForegroundColor Yellow
    Get-Process -Name "node" | Stop-Process -Force
    Start-Sleep -Seconds 2
}

Write-Host ""
Write-Host "Starting services in separate windows..." -ForegroundColor Cyan

# Start API Server
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; Write-Host 'API Server' -ForegroundColor Cyan; npm start"

Start-Sleep -Seconds 2

# Start Worker
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; Write-Host 'Worker Process' -ForegroundColor Cyan; npm run worker"

Start-Sleep -Seconds 2

# Start Frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\client'; Write-Host 'Frontend Server' -ForegroundColor Cyan; npm run dev"

# Optional: Start Cron
Write-Host ""
$cron = Read-Host "Start Cron Scheduler? (y/n)"
if ($cron -eq 'y' -or $cron -eq 'Y') {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; Write-Host 'Cron Scheduler' -ForegroundColor Cyan; npm run cron"
}

Write-Host ""
Write-Host "✅ All services starting!" -ForegroundColor Green
Write-Host ""
Write-Host "Services will open in separate windows:" -ForegroundColor Cyan
Write-Host "  1. API Server: http://localhost:5000" -ForegroundColor White
Write-Host "  2. Worker Process: processing jobs" -ForegroundColor White
Write-Host "  3. Frontend: http://localhost:3000" -ForegroundColor White
if ($cron -eq 'y' -or $cron -eq 'Y') {
    Write-Host "  4. Cron Scheduler: hourly imports" -ForegroundColor White
}
Write-Host ""
Write-Host "Access the application at:" -ForegroundColor Cyan
Write-Host "  📱 Job Board: http://localhost:3000" -ForegroundColor White
Write-Host "  📊 Admin Dashboard: http://localhost:3000/admin" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to exit this window (services will keep running)..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

