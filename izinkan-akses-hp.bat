@echo off
REM Klik dua kali SEKALI per jaringan agar HP boleh membuka aplikasi (meminta izin Administrator).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0izinkan-akses-hp.ps1"
