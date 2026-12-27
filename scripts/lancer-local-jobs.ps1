$ErrorActionPreference = "Stop"
$appDir = Split-Path -Parent $PSScriptRoot
Set-Location $appDir

function Test-PortListen([int]$Port) {
  $rows = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
  return [bool]$rows
}

function Wait-PortListen([int]$Port, [int]$Seconds) {
  $deadline = (Get-Date).AddSeconds($Seconds)
  while ((Get-Date) -lt $deadline) {
    if (Test-PortListen $Port) { return $true }
    Start-Sleep -Seconds 1
  }
  return $false
}

$npm = Get-Command npm -ErrorAction SilentlyContinue
if (-not $npm) {
  $nodeDir = Join-Path $env:ProgramFiles "nodejs"
  if (Test-Path (Join-Path $nodeDir "npm.cmd")) {
    $env:Path = "$nodeDir;$env:Path"
    $npm = Get-Command npm -ErrorAction SilentlyContinue
  }
}
if (-not $npm) {
  Write-Host "Node.js / npm est introuvable. Installez Node.js, puis relancez ce raccourci."
  exit 1
}

if (-not (Test-Path (Join-Path $appDir "node_modules"))) {
  Write-Host "Installation des dependances locales..."
  npm install
}

if (Test-PortListen 3001) {
  Write-Host "Le site local tourne deja sur http://localhost:3001"
} else {
  Write-Host "Demarrage du site local sur http://localhost:3001"
  Start-Process -FilePath "cmd.exe" -WorkingDirectory $appDir -ArgumentList "/k", "npm run dev" -WindowStyle Minimized
}

if (Test-PortListen 3002) {
  Write-Host "La recherche locale tourne deja sur le port 3002"
} else {
  Write-Host "Demarrage de la recherche locale sur le port 3002"
  Start-Process -FilePath "cmd.exe" -WorkingDirectory $appDir -ArgumentList "/k", "npm run worker:live" -WindowStyle Minimized
}

if (-not (Wait-PortListen 3001 90)) {
  Write-Host "Le site local n'a pas demarre a temps. Verifiez la fenetre npm run dev."
  exit 1
}

if (-not (Wait-PortListen 3002 45)) {
  Write-Host "La recherche locale n'a pas demarre a temps. Le site s'ouvre quand meme."
}

Start-Process "http://localhost:3001/bots/"
Write-Host "New Job est pret : http://localhost:3001"
