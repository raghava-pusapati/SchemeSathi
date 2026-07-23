"""Enhanced RAG pipeline with confidence thresholds and fallback to direct LLM."""
import logging
from typing import List, Dict, Any, Optional
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.schema import HumanMessage, SystemMessage
import google.generativeai as genai

logger = logging.getLogger(__name__)


class EnhancedRAGPipeline:
    """Enhanced RAG pipeline with confidence scoring and intelligent fallback."""
    
    def __init__(self, vector_store_manager, google_api_key: str, model: str = "gemini-1.5-flash"):
        """Initialize the enhanced RAG pipeline."""
        self.vector_store = vector_store_manager
        self.llm = ChatGoogleGenerativeAI(
            google_api_key=google_api_key,
            model=model,
            temperature=0.3
        )
        
        # Initialize Gemini for direct queries
        genai.configure(api_key=google_api_key)
        self.direct_model = genai.GenerativeModel('gemini-1.5-flash')
        
        # Confidence threshold for using RAG vs direct query
        self.confidence_threshold = 0.6
        
        self.system_prompt = """You are an expert assistant helping users understand government schemes and their eligibility.

Your task is to:
1. Provide accurate, helpful information based on the retrieved documents
2. Clearly explain eligibility criteria, benefits, and application processes
3. Always cite the specific schemes and sources you're referencing
4. List REQUIRED DOCUMENTS for applying to the schemes
5. Include IMPORTANT NOTES and helpful tips for users
6. Mention application deadlines, online/offline process details
7. If information is not in the retrieved documents, say so honestly

Response Structure:
1. **Direct Answer** - Answer the user's main question
2. **Relevant Schemes** - List applicable schemes with key details
3. **Eligibility Criteria** - Who can apply
4. **Benefits** - What you get from the scheme
5. **Required Documents** - What documents are needed for application
6. **Application Process** - How to apply (online/offline)
7. **Important Notes** - Deadlines, tips, contact information
8. **Sources** - Cite the schemes referenced

Be comprehensive and user-friendly."""
    
    def calculate_confidence(self, chunks: List[Dict[str, Any]], query: str) -> float:
        """Calculate confidence score based on retrieval quality."""
        if not chunks:
            return 0.0
        
        # Factors for confidence:
        # 1. Number of chunks retrieved
        # 2. Average similarity score
        # 3. Relevance of metadata
        
        avg_score = sum(chunk.get('similarity_score', 0) for chunk in chunks) / len(chunks)
        
        # Normalize scores (FAISS uses L2 distance, lower is better)
        # Convert to 0-1 scale where higher is better
        normalized_score = max(0, 1 - (avg_score / 100))
        
        # Adjust based on number of chunks
        chunk_factor = min(len(chunks) / 5.0, 1.0)  # Ideal is 5 chunks
        
        confidence = (normalized_score * 0.7) + (chunk_factor * 0.3)
        
        logger.info(f"Confidence score: {confidence:.2f} (threshold: {self.confidence_threshold})")
        return confidence
    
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
                f"Year: {metadata['year']}\n"
                f"Content:\n{chunk['content']}\n"
            )
        
        return "\n---\n".join(context_parts)
    
    def generate_answer_with_rag(self, query: str, context: str, user_context: Optional[Dict] = None) -> str:
        """Generate an answer using the LLM with retrieved context."""
        logger.info("Generating answer with RAG")
        
        context_str = ""
        if user_context:
            context_parts = []
            if user_context.get('age'): context_parts.append(f"Age: {user_context['age']}")
            if user_context.get('state'): context_parts.append(f"State: {user_context['state']}")
            if user_context.get('category'): context_parts.append(f"Category: {user_context['category']}")
            if user_context.get('annualIncome'): context_parts.append(f"Annual Income: ₹{user_context['annualIncome']}")
            if user_context.get('occupation'): context_parts.append(f"Occupation: {user_context['occupation']}")
            
            if context_parts:
                context_str = f"\n\nUser Profile:\n" + "\n".join(context_parts)
        
        user_prompt = f"""Based on the following government scheme documents, please answer the user's question.
{context_str}

Retrieved Documents:
{context}

User Question: {query}

Please provide a comprehensive answer following the response structure: Direct Answer, Relevant Schemes, Eligibility Criteria, Benefits, Required Documents, Application Process, Important Notes, and Sources."""
        
        messages = [
            SystemMessage(content=self.system_prompt),
            HumanMessage(content=user_prompt)
        ]
        
        try:
            response = self.llm.invoke(messages)
            return response.content
        except Exception as e:
            logger.error(f"Error generating answer with RAG: {e}")
            return f"I apologize, but I encountered an error generating the answer: {str(e)}"
    
    def generate_answer_direct(self, query: str, user_context: Optional[Dict] = None) -> str:
        """Generate answer using direct Gemini API (fallback when RAG confidence is low)."""
        logger.info("Using direct Gemini API (low RAG confidence)")
        
        context_str = ""
        if user_context:
            context_parts = []
            if user_context.get('age'): context_parts.append(f"Age: {user_context['age']}")
            if user_context.get('state'): context_parts.append(f"State: {user_context['state']}")
            if user_context.get('category'): context_parts.append(f"Category: {user_context['category']}")
            if user_context.get('annualIncome'): context_parts.append(f"Annual Income: ₹{user_context['annualIncome']}")
            if user_context.get('occupation'): context_parts.append(f"Occupation: {user_context['occupation']}")
            
            if context_parts:
                context_str = f"\n\nUser Profile:\n" + "\n".join(context_parts)
        
        prompt = f"""You are an expert on Indian government schemes. Answer the following question about government schemes comprehensively.
{context_str}

Question: {query}

Please structure your response as follows:
1. **Direct Answer** - Brief answer to the main question
2. **Relevant Schemes** - List applicable government schemes with details
3. **Eligibility Criteria** - Who can apply for these schemes
4. **Benefits** - What benefits are provided
5. **Required Documents** - List of documents typically needed for application
6. **Application Process** - How to apply (mention official websites, online/offline process)
7. **Important Notes** - Deadlines, tips, helpline numbers, and any critical information

Be specific, accurate, and helpful. Focus on providing actionable information."""
        
        try:
            response = self.direct_model.generate_content(prompt)
            return response.text
        except Exception as e:
            logger.error(f"Error with direct Gemini query: {e}")
            return f"I apologize, but I couldn't retrieve information at this time: {str(e)}"
    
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
    
    def query(self, query: str, top_k: int = 5, filters: Optional[Dict] = None, user_context: Optional[Dict] = None) -> Dict[str, Any]:
        """Execute the enhanced RAG pipeline with confidence-based fallback."""
        logger.info(f"Processing query: {query}")
        
        # Step 1: Retrieve relevant chunks
        chunks = self.retrieve_relevant_chunks(query, top_k, filters)
        
        # Step 2: Calculate confidence
        confidence = self.calculate_confidence(chunks, query)
        
        # Step 3: Decide between RAG and direct query
        if confidence >= self.confidence_threshold and chunks:
            logger.info(f"Using RAG (confidence: {confidence:.2f})")
            context = self.format_context(chunks)
            answer = self.generate_answer_with_rag(query, context, user_context)
            sources = self.extract_sources(chunks)
            method = "rag"
        else:
            logger.info(f"Using direct Gemini API (confidence: {confidence:.2f} < {self.confidence_threshold})")
            answer = self.generate_answer_direct(query, user_context)
            sources = []
            method = "direct_llm"
        
        return {
            'answer': answer,
            'sources': sources,
            'retrieved_chunks': len(chunks),
            'confidence': confidence,
            'method': method,
            'threshold': self.confidence_threshold
        }
