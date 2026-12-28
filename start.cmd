@echo off
cd /d "%~dp0"
where node >nul 2>nul
if not errorlevel 1 (
  goto launch
)
echo Node.js 18 or newer is required. Install Node.js, then open this file again.
pause
exit /b 1
:launch
node launcher.mjs site
pause
