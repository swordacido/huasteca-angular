@echo off
setlocal
cd /d "%~dp0"

title Huasteca Angular

echo ==========================================
echo  Huasteca Angular - Inicio en Windows
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js no esta instalado o no esta en el PATH.
    echo Instala Node 22.23.2 desde https://nodejs.org/ y vuelve a ejecutar.
    echo.
    pause
    exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] npm no esta disponible en el PATH.
    echo Instala Node.js con npm incluido y vuelve a ejecutar.
    echo.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [1/2] Instalando dependencias con npm...
    call npm install
    if errorlevel 1 (
        echo [ERROR] No se pudieron instalar las dependencias.
        echo.
        pause
        exit /b 1
    )
) else (
    echo [1/2] Dependencias ya instaladas.
)

echo [2/2] Iniciando Angular en http://localhost:4200 ...
echo El backend debe estar activo en http://localhost:8080 para las APIs.
echo.

start "" /b powershell -NoProfile -ExecutionPolicy Bypass -Command "for ($i=0; $i -lt 90; $i++) { try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:4200/' -TimeoutSec 1; if ($r.StatusCode -eq 200) { Start-Process 'http://localhost:4200'; break } } catch {}; Start-Sleep -Seconds 1 }" >nul 2>nul

call npm start -- --host localhost --port 4200

pause
