<#
  Menjalankan PtLSV Space agar dapat dibuka dari laptop DAN dari HP di jaringan yang sama.

  Cara pakai (PowerShell biasa, dari folder proyek):
      .\jalankan.ps1            # build tampilan bila perlu, lalu jalankan server
      .\jalankan.ps1 -Build     # paksa build ulang tampilan (setelah mengubah kode frontend)

  Hentikan server dengan Ctrl+C.
#>
param([switch]$Build)

$ErrorActionPreference = 'Stop'
$akar = $PSScriptRoot
$port = 8000

# --- 1. Build tampilan (frontend) bila belum ada atau diminta -------------------------
$dist = Join-Path $akar 'frontend\dist\index.html'
if ($Build -or -not (Test-Path $dist)) {
    Write-Host "Membangun tampilan aplikasi (frontend)..." -ForegroundColor Cyan
    Push-Location (Join-Path $akar 'frontend')
    try {
        if (-not (Test-Path 'node_modules')) { npm install }
        npm run build
        if ($LASTEXITCODE -ne 0) { throw "Build frontend gagal." }
    } finally { Pop-Location }
}

# --- 2. Cari Python di lingkungan virtual backend ------------------------------------
$python = Join-Path $akar 'backend\.venv\Scripts\python.exe'
if (-not (Test-Path $python)) {
    throw "Lingkungan Python belum ada. Jalankan dulu di folder backend: python -m venv .venv; .\.venv\Scripts\pip install -r requirements.txt"
}

# --- 3. Alamat yang bisa dibuka dari HP ------------------------------------------------
$ip = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' -and $_.PrefixOrigin -ne 'WellKnown' } |
    Select-Object -ExpandProperty IPAddress

# --- 4. Periksa firewall (tanpa mengubah apa pun) -------------------------------------
$profil = Get-NetConnectionProfile -ErrorAction SilentlyContinue | Select-Object -First 1
$aturan = Get-NetFirewallRule -DisplayName 'PtLSV Space (akses dari HP)' -ErrorAction SilentlyContinue
$firewallSiap = $aturan -and $profil -and $profil.NetworkCategory -eq 'Private'

Write-Host ""
Write-Host "==================== PtLSV Space ====================" -ForegroundColor Green
Write-Host " Di laptop ini :  http://localhost:$port"
foreach ($a in $ip) { Write-Host " Dari HP       :  http://${a}:$port" -ForegroundColor Yellow }
Write-Host " (HP harus tersambung ke Wi-Fi/hotspot yang SAMA dengan laptop)"
if (-not $firewallSiap) {
    Write-Host ""
    Write-Host " ! Firewall Windows kemungkinan masih memblokir akses dari HP." -ForegroundColor Red
    Write-Host "   Klik dua kali  izinkan-akses-hp.bat  sekali saja (akan meminta izin Administrator)." -ForegroundColor Red
}
Write-Host "====================================================="
Write-Host " Tekan Ctrl+C untuk menghentikan server."
Write-Host ""

# --- 5. Jalankan server di semua antarmuka jaringan ------------------------------------
Push-Location (Join-Path $akar 'backend')
try {
    & $python -m uvicorn app.main:app --host 0.0.0.0 --port $port
} finally { Pop-Location }
