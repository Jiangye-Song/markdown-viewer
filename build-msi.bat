@echo off
echo Building Markdown Viewer MSI Installer for Windows...
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
    echo.
)

echo Building MSI installer...
npm run build-msi

echo.
if exist "dist\*.msi" (
    echo ✓ MSI installer built successfully!
    echo.
    echo The MSI installer is located in the dist folder.
    echo You can now:
    echo   1. Double-click the .msi file to install
    echo   2. The app will be added to your Start Menu automatically
    echo   3. File associations for .md and .markdown files will be set up
    echo.
    echo Opening dist folder...
    start "" "dist"
) else (
    echo ✗ Build failed. Check the output above for errors.
)

echo.
pause