@echo off
title Sistema de Contratos ISV
cd /d "%~dp0"

echo.
echo  ============================================
echo   Sistema de Contratos ISV
echo  ============================================
echo.

echo  Iniciando processos em segundo plano (pm2)...
pm2 start ecosystem.config.js
echo.

echo  Aguardando tunel conectar...
timeout /t 8 /nobreak >nul

echo.
echo  ============================================
echo   URL ATUAL DO TESTADOR:
echo   https://xerox-baffle-saddled.ngrok-free.dev
echo  ============================================
echo.
echo  Processos rodando em segundo plano.
echo  Pode fechar esta janela normalmente.
echo.
echo  Comandos uteis no terminal:
echo    pm2 list        - ver status
echo    pm2 stop all    - parar tudo
echo    pm2 restart all - reiniciar tudo
echo.
pause
