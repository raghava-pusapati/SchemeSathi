"""FastAPI application for the RAG service."""
import logging
from typing import Optional, List
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

from config import settings
from vector_store import VectorStoreManager
from rag_pipeline import RAGPipeline

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Government Scheme RAG Service",
    description="RAG service for querying government scheme eligibility",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global instances
vector_store_manager: Optional[VectorStoreManager] = None
rag_pipeline: Optional[RAGPipeline] = None


# Request/Response models
class QueryRequest(BaseModel):
    query: str
    top_k: Optional[int] = 5
    state: Optional[str] = None
    category: Optional[str] = None


class Source(BaseModel):
    scheme_name: str
    state: str
    category: str
    file_path: str
    source_domain: str
    year: str
    doc_type: str


class QueryResponse(BaseModel):
    answer: str
    sources: List[Source]
    retrieved_chunks: int


@app.on_event("startup")
async def startup_event():
    """Initialize services on startup."""
    global vector_store_manager, rag_pipeline
    
    logger.info("Initializing RAG service...")
    
    # Initialize vector store
    vector_store_manager = VectorStoreManager(
        persist_directory=settings.vector_store_path,
        openai_api_key=settings.openai_api_key,
        embedding_model=settings.embedding_model
    )
    
    # Load existing vector store
    if not vector_store_manager.load_vectorstore():
        logger.error("Failed to load vector store. Please run ingest_documents.py first.")
        raise RuntimeError("Vector store not found")
    
    # Initialize RAG pipeline
    rag_pipeline = RAGPipeline(
        vector_store_manager=vector_store_manager,
        openai_api_key=settings.openai_api_key,
        model=settings.llm_model
    )
    
    logger.info("✅ RAG service initialized successfully")


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "Government Scheme RAG Service",
        "version": "1.0.0"
    }


@app.get("/stats")
async def get_stats():
    """Get vector store statistics."""
    if not vector_store_manager:
        raise HTTPException(status_code=503, detail="Service not initialized")
    
    return vector_store_manager.get_stats()


@app.post("/query", response_model=QueryResponse)
async def query_schemes(request: QueryRequest):
    """Query government schemes using RAG."""
    if not rag_pipeline:
        raise HTTPException(status_code=503, detail="Service not initialized")
    
    try:
        # Build filters
        filters = {}
        if request.state:
            filters['state'] = request.state
        if request.category:
            filters['category'] = request.category
        
        # Execute RAG pipeline
        result = rag_pipeline.query(
            query=request.query,
            top_k=request.top_k,
            filters=filters if filters else None
        )
        
        return QueryResponse(**result)
    
    except Exception as e:
        logger.error(f"Error processing query: {e}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.host,
        port=settings.port,
        reload=True
    )
