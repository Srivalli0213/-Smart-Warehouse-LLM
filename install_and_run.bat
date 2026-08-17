@echo off
echo ===================================================
echo   Installing Dependencies & Starting WareMind AI
echo ===================================================
echo.
call npm.cmd install
echo.
echo Starting Dev Server on http://localhost:3000 ...
call npm.cmd run dev
pause
