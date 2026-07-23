"""Configuration management for the RAG service."""
import os
from pathlib import Path
from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Application settings."""
    
    # API Keys
    openai_api_key: str
    
    # Model Configuration
    embedding_model: str = "text-embedding-3-small"
    llm_model: str = "gpt-3.5-turbo"
    
    # Chunking Configuration
    chunk_size: int = 1000
    chunk_overlap: int = 200
    
    # Retrieval Configuration
    top_k: int = 5
    similarity_threshold: float = 0.7
    
    # Paths
    documents_base_path: Path = Path(__file__).parent.parent.parent / "gov_schemes_rag"
    metadata_file: Path = Path(__file__).parent.parent.parent / "gov_schemes_rag" / "00_metadata" / "document_index.csv"
    vector_store_path: Path = Path(__file__).parent.parent / "chroma_db"
    
    # Service Configuration
    host: str = "0.0.0.0"
    port: int = 8000
    
    class Config:
        env_file = ".env"
        case_sensitive = False


# Global settings instance
settings = Settings()
