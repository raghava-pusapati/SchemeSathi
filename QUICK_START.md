# 🚀 Quick Start Guide - SchemeSathi

Get up and running in 5 minutes!

## Step 1: Install Dependencies (2 minutes)

Open terminal and run:

```bash
# Backend
cd backend
npm install

# Frontend
cd ..\frontend
npm install

# Python RAG
cd ..\python-rag-service
pip install -r requirements.txt
```

## Step 2: Setup Vector Database (2 minutes)

**IMPORTANT - Run this ONCE:**

```bash
cd python-rag-service
python src\ingest_documents.py
```

Wait for:
```
✅ Document ingestion completed successfully!
Indexed: 1314 chunks from 28 documents
```

## Step 3: Start Services (1 minute)

```bash
cd ..
start-all.bat
```

This opens 3 terminals automatically.

**OR manually:**

Terminal 1:
```bash
cd python-rag-service
python src\main.py
```

Terminal 2:
```bash
cd backend
npm start
```

Terminal 3:
```bash
cd frontend
npm start
```

## Step 4: Use the App!

1. **Open**: http://localhost:3000
2. **Register**: Click "Get Started"
3. **Complete Profile**: Add your age, state, category, etc.
4. **Ask Questions**: Go to "Ask a Question" page

## Example Questions

Try these:
- "What scholarships can I apply for?"
- "Tell me about PM-KISAN scheme"
- "Which schemes help farmers in Andhra Pradesh?"
- "What are the pension schemes for senior citizens?"

## ✅ Success Checklist

- [ ] All dependencies installed
- [ ] Document ingestion completed (1314 chunks)
- [ ] Python RAG running on port 8000
- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] Registered and logged in
- [ ] Profile completed
- [ ] Asked a question and got response

## 🐛 Quick Troubleshooting

### Error: "Vector store not found"
**Fix**: Run `python src\ingest_documents.py` first

### Error: "Port already in use"
**Fix**: Kill the process or change port in `.env`

### Warning: "MongoDB not connected"
**Fix**: This is OK! System uses in-memory storage (no setup needed)

### Error: "Module not found"
**Fix**: Run `npm install` or `pip install -r requirements.txt`

## 🎯 That's It!

You're ready to discover government schemes! 🎉

**Need more details?** See `README.md` and `IMPLEMENTATION_SUMMARY.md`
