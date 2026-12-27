@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Instale o Node.js em https://nodejs.org e tente de novo. & pause & exit /b)
echo Jogo com o modo on-line de teste em http://localhost:8123
echo So este computador consegue abrir. Feche esta janela para desligar.
start "" cmd /c "timeout /t 3 >nul & start http://localhost:8123"
node servidor/local.js
pause
