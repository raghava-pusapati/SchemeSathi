@echo off
echo ===============================================
echo  Government Scheme Eligibility Assistant Setup
echo ===============================================
echo.

echo Step 1: Setting up Python RAG Service...
cd python-rag-service
if not exist venv (
    echo Creating Python virtual environment...
    python -m venv venv
)
call venv\Scripts\activate
echo Installing Python dependencies...
pip install -r requirements.txt
cd ..
echo.

echo Step 2: Setting up Node.js Backend...
cd backend
if not exist node_modules (
    echo Installing Node.js backend dependencies...
    call npm install
)
cd ..
echo.

echo Step 3: Setting up React Frontend...
cd frontend
if not exist node_modules (
    echo Installing React frontend dependencies...
    call npm install
)
cd ..
echo.

echo ===============================================
echo  Setup Complete!
echo ===============================================
echo.
echo Next steps:
echo 1. Create .env files in each service (see .env.example files)
echo 2. Add your OPENAI_API_KEY to python-rag-service/.env
echo 3. Run ingest_documents.py to index your documents
echo 4. Start the services using start-all.bat
echo.
pause
