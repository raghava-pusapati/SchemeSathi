"""Vector store management using ChromaDB."""
import logging
from typing import List, Dict, Any, Optional
from pathlib import Path
import chromadb
from chromadb.config import Settings
from langchain_openai import OpenAIEmbeddings
from langchain_community.vectorstores import Chroma

logger = logging.getLogger(__name__)


class VectorStoreManager:
    """Manages the vector store for document embeddings."""
    
    def __init__(self, persist_directory: Path, openai_api_key: str, embedding_model: str = "text-embedding-3-small"):
        """Initialize the vector store manager."""
        self.persist_directory = persist_directory
        self.embedding_function = OpenAIEmbeddings(
            openai_api_key=openai_api_key,
            model=embedding_model
        )
        self.vectorstore: Optional[Chroma] = None
        
        # Create directory if it doesn't exist
        persist_directory.mkdir(parents=True, exist_ok=True)
    
    def create_vectorstore(self, chunks: List[Dict[str, Any]]) -> None:
        """Create and populate the vector store with document chunks."""
        logger.info(f"Creating vector store with {len(chunks)} chunks")
        
        # Extract texts and metadata
        texts = [chunk['content'] for chunk in chunks]
        metadatas = [chunk['metadata'] for chunk in chunks]
        
        # Convert numeric metadata to strings for ChromaDB
        for metadata in metadatas:
            metadata['chunk_index'] = str(metadata['chunk_index'])
            metadata['total_chunks'] = str(metadata['total_chunks'])
            metadata['year'] = str(metadata['year'])
        
        # Create vector store
        self.vectorstore = Chroma.from_texts(
            texts=texts,
            embedding=self.embedding_function,
            metadatas=metadatas,
            persist_directory=str(self.persist_directory)
        )
        
        logger.info("Vector store created and persisted successfully")
    
    def load_vectorstore(self) -> bool:
        """Load existing vector store from disk."""
        try:
            self.vectorstore = Chroma(
                persist_directory=str(self.persist_directory),
                embedding_function=self.embedding_function
            )
            
            # Test if vector store has data
            collection_count = self.vectorstore._collection.count()
            logger.info(f"Loaded vector store with {collection_count} documents")
            return collection_count > 0
        except Exception as e:
            logger.error(f"Error loading vector store: {e}")
            return False
    
    def similarity_search(self, query: str, k: int = 5, filter_dict: Optional[Dict] = None) -> List[Dict[str, Any]]:
        """Perform similarity search on the vector store."""
        if not self.vectorstore:
            raise ValueError("Vector store not initialized. Call load_vectorstore() or create_vectorstore() first.")
        
        try:
            results = self.vectorstore.similarity_search_with_score(
                query=query,
                k=k,
                filter=filter_dict
            )
            
            formatted_results = []
            for doc, score in results:
                formatted_results.append({
                    'content': doc.page_content,
                    'metadata': doc.metadata,
                    'similarity_score': float(score)
                })
            
            logger.debug(f"Found {len(formatted_results)} results for query")
            return formatted_results
        except Exception as e:
            logger.error(f"Error performing similarity search: {e}")
            return []
    
    def get_stats(self) -> Dict[str, Any]:
        """Get statistics about the vector store."""
        if not self.vectorstore:
            return {'error': 'Vector store not initialized'}
        
        try:
            count = self.vectorstore._collection.count()
            return {
                'total_chunks': count,
                'persist_directory': str(self.persist_directory)
            }
        except Exception as e:
            logger.error(f"Error getting stats: {e}")
            return {'error': str(e)}
