"""Vector store management using FAISS."""
import logging
from typing import List, Dict, Any, Optional
from pathlib import Path
import pickle
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import FAISS

logger = logging.getLogger(__name__)


class VectorStoreManager:
    """Manages the vector store for document embeddings."""
    
    def __init__(self, persist_directory: Path, google_api_key: str, embedding_model: str = "models/embedding-001"):
        """Initialize the vector store manager."""
        self.persist_directory = persist_directory
        self.embedding_function = GoogleGenerativeAIEmbeddings(
            google_api_key=google_api_key,
            model=embedding_model
        )
        self.vectorstore: Optional[FAISS] = None
        
        # Create directory if it doesn't exist
        persist_directory.mkdir(parents=True, exist_ok=True)
    
    def create_vectorstore(self, chunks: List[Dict[str, Any]]) -> None:
        """Create and populate the vector store with document chunks."""
        logger.info(f"Creating vector store with {len(chunks)} chunks")
        
        # Extract texts and metadata
        texts = [chunk['content'] for chunk in chunks]
        metadatas = [chunk['metadata'] for chunk in chunks]
        
        # Convert numeric metadata to strings
        for metadata in metadatas:
            metadata['chunk_index'] = str(metadata['chunk_index'])
            metadata['total_chunks'] = str(metadata['total_chunks'])
            metadata['year'] = str(metadata['year'])
        
        # Process in batches to avoid API timeouts
        batch_size = 20  # Reduced from 100 to avoid Google API timeout
        all_vectorstores = []
        
        for i in range(0, len(texts), batch_size):
            batch_texts = texts[i:i+batch_size]
            batch_metadatas = metadatas[i:i+batch_size]
            
            logger.info(f"Processing batch {i//batch_size + 1}/{(len(texts)-1)//batch_size + 1}")
            
            if i == 0:
                # Create initial vector store
                self.vectorstore = FAISS.from_texts(
                    texts=batch_texts,
                    embedding=self.embedding_function,
                    metadatas=batch_metadatas
                )
            else:
                # Create batch vectorstore and merge
                batch_vectorstore = FAISS.from_texts(
                    texts=batch_texts,
                    embedding=self.embedding_function,
                    metadatas=batch_metadatas
                )
                self.vectorstore.merge_from(batch_vectorstore)
            
            # Add delay between batches to avoid rate limiting
            if i + batch_size < len(texts):
                import time
                time.sleep(2)  # 2 second delay between batches
        
        # Save to disk
        self.vectorstore.save_local(str(self.persist_directory))
        logger.info("Vector store created and persisted successfully")
    
    def load_vectorstore(self) -> bool:
        """Load existing vector store from disk."""
        try:
            self.vectorstore = FAISS.load_local(
                str(self.persist_directory),
                self.embedding_function,
                allow_dangerous_deserialization=True
            )
            
            logger.info(f"Loaded vector store from {self.persist_directory}")
            return True
        except Exception as e:
            logger.error(f"Error loading vector store: {e}")
            return False
    
    def similarity_search(self, query: str, k: int = 5, filter_dict: Optional[Dict] = None) -> List[Dict[str, Any]]:
        """Perform similarity search on the vector store."""
        if not self.vectorstore:
            raise ValueError("Vector store not initialized. Call load_vectorstore() or create_vectorstore() first.")
        
        try:
            # FAISS doesn't support metadata filtering natively, so we'll retrieve more and filter
            results = self.vectorstore.similarity_search_with_score(
                query=query,
                k=k * 3 if filter_dict else k
            )
            
            formatted_results = []
            for doc, score in results:
                # Apply metadata filtering if provided
                if filter_dict:
                    match = all(doc.metadata.get(key) == value for key, value in filter_dict.items())
                    if not match:
                        continue
                
                formatted_results.append({
                    'content': doc.page_content,
                    'metadata': doc.metadata,
                    'similarity_score': float(score)
                })
                
                if len(formatted_results) >= k:
                    break
            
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
            # FAISS stores documents in index
            count = self.vectorstore.index.ntotal
            return {
                'total_chunks': count,
                'persist_directory': str(self.persist_directory)
            }
        except Exception as e:
            logger.error(f"Error getting stats: {e}")
            return {'error': str(e)}
