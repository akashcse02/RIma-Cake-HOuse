$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $ProjectRoot "backend"
$FrontendDir = Join-Path $ProjectRoot "frontend"

function Invoke-Npm {
  param([string]$WorkingDirectory, [string[]]$NpmArgs)
  Push-Location $WorkingDirectory
  try {
    Write-Host ("`n> npm " + ($NpmArgs -join " ")) -ForegroundColor Cyan
    & npm @NpmArgs
    if ($LASTEXITCODE -ne 0) { throw ("npm " + ($NpmArgs -join " ") + " failed with exit code " + $LASTEXITCODE) }
  } finally { Pop-Location }
}

function Set-EnvValue {
  param([string]$Content, [string]$Key, [string]$Value)
  $escaped = [regex]::Escape($Key)
  if ($Content -match "(?m)^$escaped=") {
    return [regex]::Replace($Content, "(?m)^$escaped=.*$", ($Key + "=" + $Value))
  }
  return ($Content.TrimEnd() + "`r`n" + $Key + "=" + $Value + "`r`n")
}

function Get-PlainText {
  param([Security.SecureString]$SecureValue)
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($SecureValue)
  try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}

function Read-StrongPassword {
  param([string]$Label)
  while ($true) {
    $secure = Read-Host $Label -AsSecureString
    $plain = Get-PlainText $secure
    if ($plain.Length -ge 12) { return $plain }
    Write-Host "Use at least 12 characters. Try again." -ForegroundColor Yellow
  }
}

Write-Host "Rima Cake House - Local Production Builder" -ForegroundColor Magenta
if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm -ErrorAction SilentlyContinue)) {
  throw "Node.js 20+ and npm are required. Install Node.js LTS, reopen PowerShell, and run this script again."
}
$nodeVersion = (node -p "process.versions.node").Split('.')[0]
if ([int]$nodeVersion -lt 20) { throw "Node.js 20 or newer is required. Current major version: $nodeVersion" }

$backendEnv = Join-Path $BackendDir ".env"
$frontendEnv = Join-Path $FrontendDir ".env"
if (-not (Test-Path $backendEnv)) { Copy-Item (Join-Path $BackendDir ".env.example") $backendEnv }
if (-not (Test-Path $frontendEnv)) { Copy-Item (Join-Path $FrontendDir ".env.example") $frontendEnv }

$envText = Get-Content $backendEnv -Raw
if ($envText -match '(?m)^JWT_SECRET=(GENERATED_BY_LOCAL_BUILD_SCRIPT|replace-this.*|)$') {
  $bytes = New-Object byte[] 48
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
  $secret = [Convert]::ToBase64String($bytes)
  $envText = Set-EnvValue $envText "JWT_SECRET" $secret
}
$rotateStaffPasswords = Read-Host "Create NEW Admin and Co-admin passwords for this setup? (Y/n)"
if ($rotateStaffPasswords -notmatch '^(n|no)$' -or $envText -match '(?m)^ADMIN_PASSWORD=(SET_A_NEW_ADMIN_PASSWORD_BEFORE_SEEDING|ChangeThis.*|)$' -or $envText -match '(?m)^COADMIN_PASSWORD=(SET_A_NEW_COADMIN_PASSWORD_BEFORE_SEEDING|ChangeThis.*|)$') {
  $adminPassword = Read-StrongPassword "Enter a NEW Admin password (12+ characters)"
  $coadminPassword = Read-StrongPassword "Enter a NEW Co-admin password (12+ characters)"
  $envText = Set-EnvValue $envText "ADMIN_PASSWORD" $adminPassword
  $envText = Set-EnvValue $envText "COADMIN_PASSWORD" $coadminPassword
}
Set-Content -Path $backendEnv -Value $envText -NoNewline -Encoding UTF8

Write-Host "Local environment files are ready. Secrets are stored only in backend/.env (not in the ZIP)." -ForegroundColor Green
Invoke-Npm $BackendDir @("install", "--no-audit", "--no-fund")
Invoke-Npm $FrontendDir @("install", "--no-audit", "--no-fund")
Invoke-Npm $FrontendDir @("run", "build")

Write-Host "`nFrontend production build completed: frontend\dist" -ForegroundColor Green
$seed = Read-Host "Is your local MongoDB service running, and should I create/update the Admin + Co-admin accounts now? (y/N)"
if ($seed -match '^(y|yes)$') { Invoke-Npm $BackendDir @("run", "seed") }

Write-Host @'

LOCAL PRODUCTION STARTUP
1) Terminal 1:
   cd backend
   npm start
2) Terminal 2:
   cd frontend
   npm run preview -- --host 127.0.0.1
3) Open: http://localhost:4173

API health check: http://localhost:5000/api/health
If the browser cannot reach the API, confirm backend/.env CLIENT_ORIGIN includes http://localhost:4173.
'@ -ForegroundColor Cyan
