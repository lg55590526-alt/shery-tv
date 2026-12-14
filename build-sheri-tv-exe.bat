@echo off
title Sheri TV Windows EXE Builder
call npm install
if errorlevel 1 exit /b 1
call npm run build
if errorlevel 1 exit /b 1
call npm install --no-save electron electron-builder
if errorlevel 1 exit /b 1
call npx electron-builder --win --config electron/builder.json
if errorlevel 1 exit /b 1
explorer release
pause