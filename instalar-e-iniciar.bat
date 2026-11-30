@echo off
setlocal
cd /d "%~dp0"

title Huasteca Angular - Instalar e iniciar

echo ==========================================
echo  Huasteca Angular - Instalar e iniciar
echo ==========================================
echo.

where winget >nul 2>nul
if errorlevel 1 (
    echo [ERROR] winget no esta disponible en este Windows.
    echo Actualiza Windows 10/11 o instala Node.js manualmente desde https://nodejs.org/
    echo.
    pause
    exit /b 1
)

where node >nul 2>nul
if not errorlevel 1 goto :node_listo

echo Instalando Node.js LTS con winget...
winget install --id OpenJS.NodeJS.LTS -e --source winget --accept-source-agreements --accept-package-agreements
if errorlevel 1 (
    echo [ERROR] No se pudo instalar Node.js con winget.
    echo.
    pause
    exit /b 1
)
if exist "%ProgramFiles%\nodejs\node.exe" set "PATH=%ProgramFiles%\nodejs;%PATH%"

:node_listo
where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js sigue sin estar en el PATH. Cierra esta ventana, vuelve a abrirla e intenta de nuevo.
    echo.
    pause
    exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] npm no esta disponible. Reinstala Node.js desde https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo Node detectado:
node --version
echo npm detectado:
npm --version

echo.
echo Iniciando el proyecto con start.bat...
echo.
call "%~dp0start.bat"
