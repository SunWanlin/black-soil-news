@echo off
cd /d "%~dp0"
start "Black Soil Preview" /min node server.mjs
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:4173
