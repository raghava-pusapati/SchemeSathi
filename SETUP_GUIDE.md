# Setup Guide - Government Scheme Eligibility Assistant

## Prerequisites

Before you begin, ensure you have:

- **Python 3.9+** installed ([Download](https://www.python.org/downloads/))
- **Node.js 18+** and npm installed ([Download](https://nodejs.org/))
- **Git** installed ([Download](https://git-scm.com/))
- **OpenAI API Key** ([Get one here](https://platform.openai.com/api-keys))

## Quick Setup (Windows)

### Option 1: Automated Setup

1. **Run the setup script:**
   ```bash
   setup.bat
   ```

2. **Configure environment variables:**
   
   **Python RAG Service** (`python-rag-service/.env`):
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   EMBEDDING_MODEL=text-embedding-3-small
   LLM_MODEL=gpt-3.5-turbo
   ```

   **Node.js Backend** (`backend/.env`):
   ```
   PORT=5000
   JWT_SECRET=your_secure_random_string_here
   PYTHON_RAG_SERVICE_URL=http://localhost:8000
   FRONTEND_URL=http://localhost:3000
   ```

   **React Frontend** (`frontend/.env`):
   ```
   REACT_APP_API_URL=http://localhost:5000
   ```

3. **Ingest documents:**
   ```bash
   cd python-rag-service
   venv\Scripts\activate
   python src\ingest_documents.py
   ```

4. **Start all services:**
   ```bash
   start-all.bat
   ```

### Option 2: Manual Setup

#### 1. Python RAG Service

```bash
cd python-rag-service

# Create virtual environment
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env
# Edit .env and add your OPENAI_API_KEY

# Ingest documents
python src\ingest_documents.py

# Start service
python src\main.py
```

Service will run on: `http://localhost:8000`

#### 2. Node.js Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file
copy .env.example .env
# Edit .env and configure variables

# Start development server
npm run dev
```

Service will run on: `http://localhost:5000`

#### 3. React Frontend

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
copy .env.example .env
# Edit .env and set REACT_APP_API_URL

# Start development server
npm start
```

Application will run on: `http://localhost:3000`

## Verification

1. **Python RAG Service:**
   - Visit: http://localhost:8000/health
   - Should return: `{"status": "healthy"}`

2. **Node.js Backend:**
   - Visit: http://localhost:5000/api/health
   - Should return health status

3. **React Frontend:**
   - Visit: http://localhost:3000
   - Should see the landing page

## First Time Use

1. **Register an account:**
   - Go to http://localhost:3000
   - Click "Get Started" or "Register"
   - Fill in your details

2. **Ask your first question:**
   - Navigate to "Query" page
   - Try: "What are the PM-KISAN scheme benefits?"

3. **View results:**
   - See the AI-generated answer
   - Check the source documents
   - View your query in History

## Troubleshooting

### Python service won't start
- Ensure Python 3.9+ is installed
- Check OPENAI_API_KEY is set in .env
- Verify virtual environment is activated

### Documents not loading
- Check file paths in `gov_schemes_rag/00_metadata/document_index.csv`
- Ensure all documents exist in their specified locations
- Run `python src\ingest_documents.py` again

### Backend connection errors
- Ensure Python RAG service is running first
- Check PYTHON_RAG_SERVICE_URL in backend/.env
- Verify ports are not in use

### Frontend not connecting
- Check REACT_APP_API_URL in frontend/.env
- Ensure backend is running
- Clear browser cache and reload

## Production Deployment

### Environment-Specific Configurations

1. **Use production-grade databases** (PostgreSQL, MongoDB) instead of in-memory storage
2. **Set secure JWT_SECRET** in backend
3. **Use environment variables** for all sensitive data
4. **Enable HTTPS** for all services
5. **Set up proper logging** and monitoring
6. **Use process managers** (PM2 for Node.js, systemd for Python)

### Recommended Architecture

```
Internet
    ↓
  Nginx (Reverse Proxy + SSL)
    ↓
    ├→ React Frontend (Static Files)
    ├→ Node.js Backend (:5000)
    └→ Python RAG Service (:8000)
```

## Need Help?

- Check the individual README files in each service directory
- Review error logs in the console
- Ensure all prerequisites are installed

## Features Checklist

- ✅ Document ingestion from PDFs, DOCX, TXT
- ✅ Vector-based semantic search
- ✅ RAG-powered answer generation
- ✅ Source attribution
- ✅ User authentication
- ✅ Query history
- ✅ State and category filtering
- ✅ Responsive UI
- ✅ Modern design with animations

Enjoy using SchemeSathi! 🎉
