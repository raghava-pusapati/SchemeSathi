"""RAG pipeline for query answering with source attribution."""
import logging
from typing import List, Dict, Any, Optional
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.prompts import ChatPromptTemplate
from langchain.schema import HumanMessage, SystemMessage

logger = logging.getLogger(__name__)


class RAGPipeline:
    """Retrieval-Augmented Generation pipeline."""
    
    def __init__(self, vector_store_manager, google_api_key: str, model: str = "gemini-1.5-flash"):
        """Initialize the RAG pipeline."""
        self.vector_store = vector_store_manager
        self.llm = ChatGoogleGenerativeAI(
            google_api_key=google_api_key,
            model=model,
            temperature=0.3
        )
        
        self.system_prompt = """You are an expert assistant helping users understand government schemes and their eligibility.

Your task is to:
1. Provide accurate, helpful information based on the retrieved documents
2. Clearly explain eligibility criteria, benefits, and application processes
3. Always cite the specific schemes and sources you're referencing
4. If information is not in the retrieved documents, say so honestly
5. Be concise but comprehensive

When answering:
- Start with a direct answer to the user's question
- List relevant schemes with their key details
- Mention eligibility criteria clearly
- Include application process if asked
- Always cite sources at the end"""
    
    def retrieve_relevant_chunks(self, query: str, top_k: int = 5, filters: Optional[Dict] = None) -> List[Dict[str, Any]]:
        """Retrieve relevant document chunks for the query."""
        logger.info(f"Retrieving top {top_k} chunks for query: {query[:100]}...")
        
        results = self.vector_store.similarity_search(
            query=query,
            k=top_k,
            filter_dict=filters
        )
        
        return results
    
    def format_context(self, chunks: List[Dict[str, Any]]) -> str:
        """Format retrieved chunks into context for the LLM."""
        context_parts = []
        
        for i, chunk in enumerate(chunks, 1):
            metadata = chunk['metadata']
            context_parts.append(
                f"[Document {i}]\n"
                f"Scheme: {metadata['scheme_name']}\n"
                f"State: {metadata['state']}\n"
                f"Category: {metadata['category']}\n"
                f"Source: {metadata['source_domain']}\n"
                f"Content:\n{chunk['content']}\n"
            )
        
        return "\n---\n".join(context_parts)
    
    def generate_answer(self, query: str, context: str) -> str:
        """Generate an answer using the LLM with retrieved context."""
        logger.info("Generating answer with LLM")
        
        user_prompt = f"""Based on the following government scheme documents, please answer the user's question.

Retrieved Documents:
{context}

User Question: {query}

Please provide a helpful answer with specific scheme names and sources."""
        
        messages = [
            SystemMessage(content=self.system_prompt),
            HumanMessage(content=user_prompt)
        ]
        
        try:
            response = self.llm.invoke(messages)
            return response.content
        except Exception as e:
            logger.error(f"Error generating answer: {e}")
            return f"I apologize, but I encountered an error generating the answer: {str(e)}"
    
    def extract_sources(self, chunks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Extract unique source information from chunks."""
        sources = {}
        
        for chunk in chunks:
            metadata = chunk['metadata']
            scheme_name = metadata['scheme_name']
            
            if scheme_name not in sources:
                sources[scheme_name] = {
                    'scheme_name': scheme_name,
                    'state': metadata['state'],
                    'category': metadata['category'],
                    'file_path': metadata['file_path'],
                    'source_domain': metadata['source_domain'],
                    'year': metadata['year'],
                    'doc_type': metadata['doc_type']
                }
        
        return list(sources.values())
    
    def query(self, query: str, top_k: int = 5, filters: Optional[Dict] = None) -> Dict[str, Any]:
        """Execute the full RAG pipeline for a query."""
        logger.info(f"Processing query: {query}")
        
        # Step 1: Retrieve relevant chunks
        chunks = self.retrieve_relevant_chunks(query, top_k, filters)
        
        if not chunks:
            return {
                'answer': "I couldn't find any relevant information in the government scheme documents. Please try rephrasing your question or asking about a different topic.",
                'sources': [],
                'retrieved_chunks': 0
            }
        
        # Step 2: Format context
        context = self.format_context(chunks)
        
        # Step 3: Generate answer
        answer = self.generate_answer(query, context)
        
        # Step 4: Extract sources
        sources = self.extract_sources(chunks)
        
        return {
            'answer': answer,
            'sources': sources,
            'retrieved_chunks': len(chunks)
        }
