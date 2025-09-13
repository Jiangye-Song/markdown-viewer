@echo off
echo Building Markdown Viewer for Windows...
npm run build-win
echo.
echo Build complete! 
echo The installer is located in the dist folder.
echo.
echo To set up file associations:
echo 1. Install the app using the generated installer
echo 2. Run register-file-association.reg as administrator
echo.
pause