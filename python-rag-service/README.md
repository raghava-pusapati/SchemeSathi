# Python RAG Service

This service handles document ingestion, embedding generation, vector storage, and intelligent retrieval for the Government Scheme Eligibility Assistant.

## Setup

1. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Create `.env` file:
```bash
cp .env.example .env
# Add your Google Gemini API key
```

4. Ingest documents:
```bash
python src/ingest_documents.py
```

5. Run the service:
```bash
python src/main.py
```

The service will run on `http://localhost:8000`

## API Endpoints

- `POST /query` - Query schemes with RAG
- `GET /health` - Health check
- `GET /stats` - Get document statistics

## Architecture

- **Document Loader**: Reads PDFs, DOCX, and TXT files
- **Text Chunker**: Splits documents into semantic chunks
- **Embedding Generator**: Creates vector embeddings using OpenAI
- **Vector Store**: ChromaDB for efficient similarity search
- **RAG Pipeline**: Retrieves relevant chunks and generates answers
