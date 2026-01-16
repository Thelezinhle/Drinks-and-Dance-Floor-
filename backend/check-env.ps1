#!/usr/bin/env pwsh
# Backend Environment Validator

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "🔍 Checking Backend Environment Configuration" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`n" -ForegroundColor Cyan

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "❌ .env file not found" -ForegroundColor Red
    Write-Host "   Run: copy .env.example .env`n" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ .env file found`n" -ForegroundColor Green

# Load environment variables
Get-Content ".env" | ForEach-Object {
    if ($_ -match '^([^=]+)=(.*)$') {
        $key = $matches[1]
        $value = $matches[2]
        
        # Hide sensitive values
        if ($key -match "(KEY|PASSWORD|SECRET|TOKEN|URL)") {
            $displayValue = if ($value.Length -gt 10) { 
                ($value.Substring(0, 10) + "...") 
            } else { 
                "••••••" 
            }
        } else {
            $displayValue = $value
        }
        
        if ([string]::IsNullOrWhiteSpace($value)) {
            Write-Host "⚠️  $key = <empty>" -ForegroundColor Yellow
        } else {
            Write-Host "✅ $key = $displayValue" -ForegroundColor Green
        }
    }
}

Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "Required Variables Checklist:" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`n" -ForegroundColor Cyan

$required = @(
    "SUPABASE_URL",
    "SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_KEY",
    "FIREBASE_PROJECT_ID",
    "FIREBASE_SERVICE_ACCOUNT_KEY"
)

$missing = @()

foreach ($key in $required) {
    $envKey = [Environment]::GetEnvironmentVariable($key, "Process")
    # Try to get from .env file
    $envContent = Get-Content ".env" -Raw
    $envKey = if ($envContent -match "$key=(.+)") { $matches[1] } else { $null }
    
    if ([string]::IsNullOrWhiteSpace($envKey)) {
        Write-Host "❌ Missing: $key" -ForegroundColor Red
        $missing += $key
    } else {
        Write-Host "✅ Set: $key" -ForegroundColor Green
    }
}

if ($missing.Count -gt 0) {
    Write-Host "`n⚠️  Please add missing variables to .env file" -ForegroundColor Yellow
    exit 1
}

Write-Host "`n✅ All required variables are configured!" -ForegroundColor Green
Write-Host "`n💡 Next: Run 'npm run dev' or './dev.ps1'" -ForegroundColor Cyan
