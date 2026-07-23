# SchemeSathi - Government Scheme Eligibility Assistant

A full-stack RAG-powered application that helps users discover and understand government schemes they're eligible for.

## 🚀 Features

### Core Features
- **Smart RAG Pipeline**: Retrieves relevant scheme documents with confidence scoring
- **Intelligent Fallback**: Uses direct Gemini API when document confidence is low
- **Personalized Recommendations**: Context-aware queries based on user demographics
- **Comprehensive Answers**: Includes eligibility, benefits, required documents, application process, and important notes
- **MongoDB Integration**: Optional persistent storage with automatic fallback to in-memory mode
- **JWT Authentication**: Secure user registration and login

### User Features
- Register and login with email/password
- Complete demographic profile (age, state, category, income, occupation, etc.)
- Ask questions about government schemes
- Get personalized results based on your profile
- View required documents for schemes
- See detailed application process
- Access important notes, deadlines, and helpline numbers

## 🏗️ Architecture

```
┌─────────────────┐
│  React Frontend │  (Port 3000)
│   TailwindCSS   │
└────────┬────────┘
         │
         │ HTTP/REST
         ▼
┌─────────────────┐
│  Node.js API    │  (Port 5000)
│   Express.js    │
│   JWT Auth      │
│   MongoDB       │
└────────┬────────┘
         │
         │ HTTP/REST
         ▼
┌─────────────────┐
│  Python RAG     │  (Port 8000)
│   FastAPI       │
│   LangChain     │
│   FAISS         │
│   Gemini API    │
└─────────────────┘
```

## 📋 Prerequisites

### Required
- **Node.js** 18+ (https://nodejs.org/)
- **Python** 3.9+ (https://www.python.org/downloads/)
- **Google Gemini API Key** (Free tier available)

### Optional
- **MongoDB** 6+ (https://www.mongodb.com/try/download/community)
  - Skip if you're okay with in-memory storage (data lost on restart)

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone https://github.com/raghava-pusapati/SchemeSathi.git
cd SchemeSathi
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
cd ..
```

### 3. Install Frontend Dependencies
```bash
cd frontend
npm install
cd ..
```

### 4. Install Python Dependencies
```bash
cd python-rag-service
pip install -r requirements.txt
cd ..
```

### 5. Configure Environment Variables

All `.env` files are already configured with your API key!

**Optional**: If you want MongoDB, uncomment `MONGODB_URI` in `backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/schemesathi
```

## 📊 Document Ingestion (ONE-TIME SETUP)

**IMPORTANT**: Run this once to create the vector database:

```bash
cd python-rag-service
python src\ingest_documents.py
```

**What it does:**
- Loads 28-35 government scheme documents (PDF/TXT)
- Creates ~1,300 text chunks
- Generates embeddings using Google Gemini
- Saves to `faiss_db/` folder
- Takes ~2-3 minutes

**Expected Output:**
```
Loading documents from: D:\SchemeSathi\gov_schemes_rag
Loading metadata from: D:\SchemeSathi\gov_schemes_rag\00_metadata\document_index.csv
Loaded 28 documents
Created 1314 chunks
Processing batch 1/66
...
✅ Document ingestion completed successfully!
```

## 🚀 Running the Application

### Option A: Use Start Script (Recommended)
```bash
start-all.bat
```

This opens 3 terminals for each service.

### Option B: Manual Start

**Terminal 1 - Python RAG Service:**
```bash
cd python-rag-service
python src\main.py
```

**Terminal 2 - Node.js Backend:**
```bash
cd backend
npm start
```

**Terminal 3 - React Frontend:**
```bash
cd frontend
npm start
```

## 🌐 Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api/health
- **Python RAG API**: http://localhost:8000/health

## 🎯 Usage Guide

### 1. Register/Login
- Visit http://localhost:3000
- Click "Get Started" or "Login"
- Create account with email/password

### 2. Complete Your Profile
- Go to Profile page
- Fill demographic information:
  - Age
  - State
  - Category (General/SC/ST/OBC/EWS)
  - Annual Income
  - Occupation
  - Gender
  - Phone Number

### 3. Ask Questions
- Go to "Ask a Question" page
- Toggle "Use my profile for personalized results" (ON)
- Ask questions like:
  - "What scholarships can I apply for?"
  - "Which schemes are available for farmers in Andhra Pradesh?"
  - "Tell me about PM-KISAN eligibility"
  - "What healthcare schemes can senior citizens access?"

### 4. View Results
- **Direct Answer**: Quick response to your question
- **Relevant Schemes**: List of applicable schemes
- **Eligibility**: Who can apply
- **Benefits**: What you get
- **Required Documents**: Documents needed for application
- **Application Process**: Step-by-step guide
- **Important Notes**: Deadlines, helplines, tips
- **Sources**: Referenced scheme documents

## 🧪 Example Queries

```
✅ "What are the education schemes for SC/ST students in Telangana?"
✅ "Tell me about PM-KISAN scheme benefits and eligibility"
✅ "Which schemes can help farmers with crop insurance?"
✅ "What scholarships are available for engineering students?"
✅ "Show me pension schemes for senior citizens"
✅ "What documents do I need to apply for Aarogyasri?"
```

## 🔧 Configuration

### Confidence Threshold
Control when to use RAG vs direct Gemini API:

**File**: `python-rag-service/src/enhanced_rag_pipeline.py`
```python
self.confidence_threshold = 0.6  # Range: 0.0 to 1.0
```
- **Higher (0.8)**: More strict, uses direct API more often
- **Lower (0.4)**: More lenient, uses RAG more often

### Batch Size for Embeddings
**File**: `python-rag-service/src/vector_store.py`
```python
batch_size = 20  # Reduce if API errors, increase for speed
time.sleep(2)    # Delay between batches in seconds
```

## 📁 Project Structure

```
SchemeSathi/
├── frontend/                    # React frontend
│   ├── src/
│   │   ├── components/         # Navbar component
│   │   ├── pages/              # All page components
│   │   ├── context/            # Auth context
│   │   └── services/           # API service
│   └── package.json
│
├── backend/                     # Node.js backend
│   ├── src/
│   │   ├── config/             # Database config
│   │   ├── models/             # MongoDB models
│   │   ├── routes/             # API routes
│   │   ├── middleware/         # Auth middleware
│   │   └── data/               # In-memory storage
│   └── package.json
│
├── python-rag-service/          # Python RAG service
│   ├── src/
│   │   ├── main.py            # FastAPI app
│   │   ├── enhanced_rag_pipeline.py  # Smart RAG
│   │   ├── vector_store.py    # FAISS vector store
│   │   ├── document_loader.py # Document loading
│   │   ├── chunking.py        # Text chunking
│   │   └── config.py          # Configuration
│   ├── requirements.txt
│   └── faiss_db/              # Vector database (created)
│
├── gov_schemes_rag/            # Government scheme documents
│   ├── 00_metadata/
│   │   └── document_index.csv
│   ├── central/               # Central govt schemes
│   ├── andhra_pradesh/        # AP state schemes
│   └── telangana/             # Telangana schemes
│
├── start-all.bat              # Start script
├── README.md                  # This file
└── IMPLEMENTATION_SUMMARY.md  # Detailed implementation docs
```

## 🎨 Technology Stack

### Frontend
- React 18
- React Router
- TailwindCSS
- Framer Motion
- React Toastify
- Axios

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs
- express-validator
- helmet, cors, morgan

### Python RAG Service
- FastAPI
- LangChain
- Google Generative AI (Gemini)
- FAISS (Vector Store)
- PyPDF + python-docx
- Pandas

## 📊 API Endpoints

### Backend API (Port 5000)

**Authentication:**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify` - Verify JWT token

**User:**
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile

**Query:**
- `POST /api/query/ask` - Submit query (with user context)
- `GET /api/query/history` - Get query history
- `GET /api/query/stats` - Get RAG service stats

**Health:**
- `GET /api/health` - Health check

### Python RAG API (Port 8000)

- `GET /health` - Health check
- `GET /stats` - Vector store statistics
- `POST /query` - Query with RAG pipeline

## 🐛 Troubleshooting

### Problem: MongoDB connection failed
**Solution**: This is OK! System automatically falls back to in-memory storage.
```
⚠ Running in IN-MEMORY mode. Data will not persist!
```
To enable MongoDB:
1. Install MongoDB or use MongoDB Atlas
2. Uncomment `MONGODB_URI` in `backend/.env`

### Problem: Google API 504 Deadline Exceeded
**Solution**: Already fixed! Batch size reduced to 20 with delays.
If still happens, reduce batch size further in `vector_store.py`.

### Problem: Vector store not found
**Solution**: Run document ingestion first:
```bash
cd python-rag-service
python src\ingest_documents.py
```

### Problem: Port already in use
**Solution**: 
```bash
# Windows: Find and kill process
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```
Or change PORT in `.env` files.

### Problem: Frontend proxy errors
**Solution**: Ensure backend is running on port 5000.

## 🔐 Security Notes

- JWT tokens expire after 7 days
- Passwords hashed with bcrypt (10 rounds)
- Rate limiting: 100 requests per 15 minutes per IP
- CORS enabled for frontend origin only
- Helmet.js for security headers

## 📈 Performance

- **Document Loading**: ~30 seconds
- **Embedding Generation**: ~2-3 minutes (one-time)
- **Query Response Time**: 
  - RAG mode: 2-5 seconds
  - Direct LLM: 3-6 seconds
- **Vector Search**: <100ms

## 🎯 Key Features Explained

### 1. Confidence-Based Routing
The system calculates a confidence score (0-1) based on:
- Similarity scores of retrieved documents
- Number of relevant chunks found
- Metadata relevance

If confidence ≥ 0.6: Uses RAG with retrieved documents
If confidence < 0.6: Falls back to direct Gemini API

### 2. Context-Aware Queries
When enabled, user profile is automatically included:
```
Query: "What scholarships can I apply for?"

Enhanced Query: "What scholarships can I apply for?

User Context: I am 22 years old from Andhra Pradesh 
belonging to SC category with annual income of ₹300000."
```

### 3. Comprehensive Responses
Every answer includes:
1. Direct answer to the question
2. List of relevant schemes
3. Eligibility criteria
4. Benefits provided
5. **Required documents** for application
6. **Application process** (online/offline)
7. **Important notes**, deadlines, helplines

## 🤝 Contributing

This is a learning project. Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## 📝 License

MIT License - Feel free to use this project for learning and development.

## 🙏 Acknowledgments

- **Google Gemini API** for LLM capabilities
- **LangChain** for RAG framework
- **FAISS** for vector search
- Government scheme documents from official sources

## 📞 Support

For issues or questions:
1. Check `IMPLEMENTATION_SUMMARY.md` for detailed docs
2. Review troubleshooting section above
3. Check console logs in browser/terminal

## 🎉 You're Ready!

```bash
# Quick start:
cd python-rag-service
python src\ingest_documents.py  # One-time setup
cd ..
start-all.bat                   # Start all services
```

Visit http://localhost:3000 and start exploring government schemes! 🚀

---

**API Key Used**: `AIzaSyCCqUe-A_tg12BChsBuQQtRvV3J28rz5oc`

**Made with ❤️ for helping citizens access government schemes**
