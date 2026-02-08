@echo off
REM Fluxion VS Code Extension - Final Publish Script

echo ========================================
echo Fluxion Extension - Publishing
echo ========================================
echo.

cd /d "%~dp0"

echo IMPORTANT: You need an Azure Personal Access Token!
echo Get it from: https://dev.azure.com
echo.
echo Steps:
echo 1. Sign in to Azure DevOps
echo 2. Profile ^> Personal Access Tokens ^> + New Token
echo 3. Name: VS Code Publishing
echo 4. Scope: Marketplace (Manage) - CHECK THIS!
echo 5. Copy the token
echo.
pause
echo.

echo Step 1: Login to marketplace...
echo.
npx @vscode/vsce login Fluxion-Engine
echo.

if errorlevel 1 (
    echo ERROR: Login failed!
    echo Make sure you have a valid PAT token.
    pause
    exit /b 1
)

echo.
echo Step 2: Publishing extension...
echo.
npx @vscode/vsce publish
echo.

if errorlevel 1 (
    echo ERROR: Publishing failed!
    echo Check the error messages above.
    pause
    exit /b 1
)

echo.
echo ========================================
echo SUCCESS! Extension Published!
echo ========================================
echo.
echo Your extension will be live at:
echo https://marketplace.visualstudio.com/items?itemName=Fluxion-Engine.fluxion-vscode
echo.
echo It may take 5-10 minutes to appear in the marketplace.
echo.
pause
