"""Script to ingest and index all documents into the vector store."""
import logging
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent))

from config import settings
from document_loader import DocumentLoader
from chunking import DocumentChunker
from vector_store import VectorStoreManager

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


def main():
    """Main ingestion pipeline."""
    logger.info("Starting document ingestion pipeline")
    
    # Step 1: Load all documents with metadata
    logger.info("Step 1: Loading documents")
    documents = DocumentLoader.load_all_documents(
        base_path=settings.documents_base_path,
        metadata_file=settings.metadata_file
    )
    
    if not documents:
        logger.error("No documents loaded. Exiting.")
        return
    
    logger.info(f"Loaded {len(documents)} documents")
    
    # Step 2: Chunk documents
    logger.info("Step 2: Chunking documents")
    chunker = DocumentChunker(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap
    )
    chunks = chunker.chunk_documents(documents)
    logger.info(f"Created {len(chunks)} chunks")
    
    # Step 3: Create vector store
    logger.info("Step 3: Creating vector store")
    vector_store_manager = VectorStoreManager(
        persist_directory=settings.vector_store_path,
        google_api_key=settings.google_api_key,
        embedding_model=settings.embedding_model
    )
    
    vector_store_manager.create_vectorstore(chunks)
    
    # Step 4: Verify
    logger.info("Step 4: Verifying vector store")
    stats = vector_store_manager.get_stats()
    logger.info(f"Vector store stats: {stats}")
    
    logger.info("✅ Document ingestion completed successfully!")


if __name__ == "__main__":
    main()
