$ErrorActionPreference = "Stop"

# Create logs directory
$logDir = "$pwd\logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

Write-Output "Starting Eureka Server..."
Start-Process cmd.exe -ArgumentList "/c mvn spring-boot:run" -WorkingDirectory "backend/eureka-server" -RedirectStandardOutput "$logDir\eureka-server.log" -RedirectStandardError "$logDir\eureka-server-error.log" -NoNewWindow
Start-Sleep -Seconds 12

Write-Output "Starting API Gateway..."
Start-Process cmd.exe -ArgumentList "/c mvn spring-boot:run" -WorkingDirectory "backend/api-gateway" -RedirectStandardOutput "$logDir\api-gateway.log" -RedirectStandardError "$logDir\api-gateway-error.log" -NoNewWindow

Write-Output "Starting Auth Service..."
Start-Process cmd.exe -ArgumentList "/c mvn spring-boot:run" -WorkingDirectory "backend/auth-service" -RedirectStandardOutput "$logDir\auth-service.log" -RedirectStandardError "$logDir\auth-service-error.log" -NoNewWindow

Write-Output "Starting Profile Service..."
Start-Process cmd.exe -ArgumentList "/c mvn spring-boot:run" -WorkingDirectory "backend/profile-service" -RedirectStandardOutput "$logDir\profile-service.log" -RedirectStandardError "$logDir\profile-service-error.log" -NoNewWindow

Write-Output "Starting Job Service..."
Start-Process cmd.exe -ArgumentList "/c mvn spring-boot:run" -WorkingDirectory "backend/job-service" -RedirectStandardOutput "$logDir\job-service.log" -RedirectStandardError "$logDir\job-service-error.log" -NoNewWindow

Write-Output "Starting Application Service..."
$env:RESEND_API_KEY=""
$env:RESEND_FROM_EMAIL="onboarding@resend.dev"
Start-Process cmd.exe -ArgumentList "/c mvn spring-boot:run" -WorkingDirectory "backend/application-service" -RedirectStandardOutput "$logDir\application-service.log" -RedirectStandardError "$logDir\application-service-error.log" -NoNewWindow

Write-Output "Starting Scheduler Service..."
Start-Process cmd.exe -ArgumentList "/c mvn spring-boot:run" -WorkingDirectory "backend/scheduler-service" -RedirectStandardOutput "$logDir\scheduler-service.log" -RedirectStandardError "$logDir\scheduler-service-error.log" -NoNewWindow

Write-Output "All services launched! Logs are streaming to logs/ directory."
