@echo off
cd /d "%~dp0"
set "TEMP=%CD%\.local"
set "TMP=%TEMP%"
if not exist ".local" mkdir ".local"
node server.cjs --open
if errorlevel 1 pause
