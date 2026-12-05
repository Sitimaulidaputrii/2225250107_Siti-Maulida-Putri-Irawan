@echo off
REM Klik dua kali untuk menjalankan PtLSV Space (bisa dibuka dari laptop dan HP).
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0jalankan.ps1" %*
pause
