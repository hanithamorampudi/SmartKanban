
@echo off
title SmartKanban Startup

echo =====================================
echo       STARTING SMARTKANBAN
echo =====================================

echo.
echo Checking ML Service...
powershell -NoProfile -Command "if (Test-NetConnection 127.0.0.1 -Port 5000 -InformationLevel Quiet) { exit 0 } else { exit 1 }"
if errorlevel 1 (
    echo Starting ML Service...
    start "SmartKanban - ML Service" cmd /k "cd /d ""%~dp0backend\ml-service"" && py -3.7 ml_api.py"
) else (
    echo ML Service is already running.
)

timeout /t 2 /nobreak >nul

echo.
echo Checking Backend...
powershell -NoProfile -Command "if (Test-NetConnection 127.0.0.1 -Port 3030 -InformationLevel Quiet) { exit 0 } else { exit 1 }"
if errorlevel 1 (
    echo Starting Backend...
    start "SmartKanban - Backend" cmd /k "cd /d ""%~dp0backend"" && npm start"
) else (
    echo Backend is already running.
)

timeout /t 2 /nobreak >nul

echo.
echo Checking Frontend...
powershell -NoProfile -Command "if (Test-NetConnection 127.0.0.1 -Port 3000 -InformationLevel Quiet) { exit 0 } else { exit 1 }"
if errorlevel 1 (
    echo Starting Frontend...
    start "SmartKanban - Frontend" cmd /k "cd /d ""%~dp0frontend"" && npm start"
) else (
    echo Frontend is already running.
)

echo.
echo =====================================
echo       SMARTKANBAN READY
echo =====================================
echo Open http://localhost:3000
echo.
pause
