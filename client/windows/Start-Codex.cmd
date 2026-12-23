@echo off
setlocal
chcp 65001 >nul
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -File "%~dp0client\Bridge.ps1" -Launch
set "code=%errorlevel%"
if not "%code%"=="0" pause
exit /b %code%
