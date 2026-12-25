@echo off
cd /d "%~dp0"
where npx >nul 2>nul || (echo Instale o Node.js em https://nodejs.org e tente de novo. & pause & exit /b)
echo Abrindo o jogo em http://localhost:8123
start "" cmd /c "timeout /t 5 >nul & start http://localhost:8123"
call npx --yes serve -l 8123
pause
