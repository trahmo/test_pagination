# PowerShell script to start Angular development server with HTTP

Write-Host "Starting Angular development server with HTTP..." -ForegroundColor Green
Write-Host "The application will be available at: http://localhost:4200" -ForegroundColor Yellow
Write-Host ""

# Start the Angular development server
ng serve --host 0.0.0.0 --port 4200 --disable-host-check

Write-Host ""
Write-Host "Development server stopped." -ForegroundColor Red
