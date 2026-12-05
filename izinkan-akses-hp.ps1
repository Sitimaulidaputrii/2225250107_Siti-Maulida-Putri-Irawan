<#
  Mengizinkan HP di jaringan yang SAMA membuka PtLSV Space di laptop ini.
  Cukup dijalankan SEKALI per jaringan Wi-Fi/hotspot. Membutuhkan izin Administrator
  (skrip akan meminta sendiri lewat jendela "User Account Control").

  Yang dilakukan:
    1. Menandai jaringan yang sedang dipakai sebagai "Private" (jaringan tepercaya).
       HANYA lakukan ini untuk Wi-Fi rumah atau hotspot HP milik sendiri,
       JANGAN untuk Wi-Fi umum/kos/kampus/sekolah.
    2. Membuat aturan firewall yang mengizinkan port 8000 (aplikasi) dan 5173
       (mode pengembangan), hanya dari perangkat di jaringan lokal yang sama.

  Untuk membatalkan:  Remove-NetFirewallRule -DisplayName 'PtLSV Space (akses dari HP)'
#>

# Minta hak Administrator bila belum
$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
    [Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $admin) {
    Start-Process powershell -Verb RunAs -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`""
    return
}

$profil = Get-NetConnectionProfile | Select-Object -First 1
Write-Host ""
Write-Host "Jaringan saat ini: '$($profil.Name)' (jenis: $($profil.NetworkCategory))" -ForegroundColor Cyan
Write-Host "Tandai jaringan ini sebagai jaringan pribadi yang tepercaya?"
Write-Host "Jawab Y hanya untuk Wi-Fi rumah atau hotspot HP milik sendiri." -ForegroundColor Yellow
$jawab = Read-Host "Lanjutkan? (Y/N)"
if ($jawab -notmatch '^[Yy]') {
    Write-Host "Dibatalkan. Tidak ada yang diubah."
    Read-Host "Tekan Enter untuk menutup"
    return
}

if ($profil.NetworkCategory -ne 'Private') {
    Set-NetConnectionProfile -InterfaceIndex $profil.InterfaceIndex -NetworkCategory Private
}

Get-NetFirewallRule -DisplayName 'PtLSV Space (akses dari HP)' -ErrorAction SilentlyContinue | Remove-NetFirewallRule
New-NetFirewallRule -DisplayName 'PtLSV Space (akses dari HP)' `
    -Direction Inbound -Protocol TCP -LocalPort 8000, 5173 `
    -RemoteAddress LocalSubnet -Profile Private -Action Allow | Out-Null

Write-Host ""
Write-Host "Selesai! HP di jaringan '$($profil.Name)' sekarang dapat membuka aplikasi." -ForegroundColor Green
Write-Host "Jalankan server dengan  .\jalankan.ps1  lalu buka alamat 'Dari HP' yang ditampilkan."
Read-Host "Tekan Enter untuk menutup"
