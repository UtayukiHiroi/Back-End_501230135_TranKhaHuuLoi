@echo off
echo Starting Development Environment...
echo.
echo Step 1: Installing backend dependencies...
cd /d "%~dp0"
npm install
echo.
echo Step 2: Starting backend server on port 3200...
start "Backend Server" cmd /k "node server.js"
echo.
echo Step 3: Installing frontend dependencies...
cd client
npm install
echo.
echo Step 4: Starting frontend development server on port 3000...
start "Frontend Server" cmd /k "npm start"
echo.
echo Development environment is starting...
echo Backend: http://localhost:3200
echo Frontend: http://localhost:3000
echo.
pause 