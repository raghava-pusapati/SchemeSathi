# Government Scheme Eligibility Assistant

A full-stack RAG (Retrieval-Augmented Generation) application to help users find and understand government schemes they're eligible for.

## 🏗️ Architecture

- **Python RAG Service**: Document processing, embeddings, vector store, and intelligent retrieval
- **Node.js Backend**: Authentication, API orchestration, session management
- **React Frontend**: Modern, responsive UI for querying schemes

## 📁 Project Structure

```
.
├── python-rag-service/       # Python RAG pipeline
│   ├── src/
│   ├── requirements.txt
│   └── README.md
├── backend/                  # Node.js backend
│   ├── src/
│   ├── package.json
│   └── README.md
├── frontend/                 # React frontend
│   ├── src/
│   ├── package.json
│   └── README.md
└── gov_schemes_rag/         # Documents and metadata
```

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm or yarn

### 1. Setup Python RAG Service

```bash
cd python-rag-service
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python src/ingest_documents.py
python src/main.py
```

### 2. Setup Node.js Backend

```bash
cd backend
npm install
npm run dev
```

### 3. Setup React Frontend

```bash
cd frontend
npm install
npm start
```

## 🔑 Environment Variables

Create `.env` files in each service:

**python-rag-service/.env**
```
OPENAI_API_KEY=your_openai_api_key
```

**backend/.env**
```
PORT=5000
PYTHON_RAG_SERVICE_URL=http://localhost:8000
JWT_SECRET=your_jwt_secret
```

**frontend/.env**
```
REACT_APP_API_URL=http://localhost:5000
```

## 📖 Features

- ✅ Document ingestion from metadata-driven sources
- ✅ Intelligent text chunking and embedding
- ✅ Vector-based semantic search
- ✅ Source-aware answer generation
- ✅ User authentication and session management
- ✅ Modern, responsive UI
- ✅ Scheme categorization by state and category

## 🛠️ Tech Stack

- **Python**: FastAPI, LangChain, ChromaDB, OpenAI
- **Node.js**: Express, JWT, bcrypt
- **React**: React Router, Axios, TailwindCSS

## 📝 License

MIT
