@echo off
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel% neq 0 (
  echo Node.js is required to start Acoustic Vision.
  echo Install Node.js, then run this file again.
  pause
  exit /b 1
)

start "" node server.js
ping 127.0.0.1 -n 2 >nul
start "" http://localhost:8000
