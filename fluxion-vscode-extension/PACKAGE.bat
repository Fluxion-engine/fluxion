@echo off
REM Fluxion VS Code Extension - Publish Script

echo ========================================
echo Fluxion Extension Publishing
echo ========================================
echo.

cd /d "%~dp0"

echo Step 1: Packaging extension...
echo.
npx @vscode/vsce package
echo.

if errorlevel 1 (
    echo ERROR: Packaging failed!
    echo Check the error messages above.
    pause
    exit /b 1
)

echo ========================================
echo SUCCESS! Extension packaged!
echo ========================================
echo.
echo File created: fluxion-vscode-0.1.0.vsix
echo.
echo Next steps:
echo 1. Get Azure PAT token from: https://dev.azure.com
echo 2. Run: npx @vscode/vsce login Fluxion-Engine
echo 3. Run: npx @vscode/vsce publish
echo.
echo Or use the PUBLISH.bat script
echo.
pause
