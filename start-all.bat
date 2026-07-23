@echo off
echo ===============================================
echo  Starting All Services
echo ===============================================
echo.

echo Starting Python RAG Service (Port 8000)...
start "Python RAG Service" cmd /k "cd python-rag-service && venv\Scripts\activate && python src\main.py"

timeout /t 3 /nobreak > nul

echo Starting Node.js Backend (Port 5000)...
start "Node.js Backend" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak > nul

echo Starting React Frontend (Port 3000)...
start "React Frontend" cmd /k "cd frontend && npm start"

echo.
echo ===============================================
echo All services started in separate windows!
echo ===============================================
echo.
echo Services:
echo - Python RAG Service: http://localhost:8000
echo - Node.js Backend: http://localhost:5000
echo - React Frontend: http://localhost:3000
echo.
echo Press any key to exit...
pause > nul
