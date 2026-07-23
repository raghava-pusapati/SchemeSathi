"""Document loading utilities for various file formats."""
import logging
from pathlib import Path
from typing import List, Dict, Any
import pandas as pd
from pypdf import PdfReader
import docx

logger = logging.getLogger(__name__)


class DocumentLoader:
    """Handles loading of various document formats."""
    
    @staticmethod
    def load_pdf(file_path: Path) -> str:
        """Load text from PDF file."""
        try:
            reader = PdfReader(file_path)
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
            return text.strip()
        except Exception as e:
            logger.error(f"Error loading PDF {file_path}: {e}")
            return ""
    
    @staticmethod
    def load_docx(file_path: Path) -> str:
        """Load text from DOCX file."""
        try:
            doc = docx.Document(file_path)
            text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
            return text.strip()
        except Exception as e:
            logger.error(f"Error loading DOCX {file_path}: {e}")
            return ""
    
    @staticmethod
    def load_txt(file_path: Path) -> str:
        """Load text from TXT file."""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                return f.read().strip()
        except Exception as e:
            logger.error(f"Error loading TXT {file_path}: {e}")
            return ""
    
    @classmethod
    def load_document(cls, file_path: Path) -> str:
        """Load document based on file extension."""
        suffix = file_path.suffix.lower()
        
        if suffix == '.pdf':
            return cls.load_pdf(file_path)
        elif suffix == '.docx':
            return cls.load_docx(file_path)
        elif suffix == '.txt':
            return cls.load_txt(file_path)
        else:
            logger.warning(f"Unsupported file format: {suffix}")
            return ""
    
    @staticmethod
    def load_metadata(metadata_file: Path) -> pd.DataFrame:
        """Load document metadata from CSV."""
        try:
            df = pd.read_csv(metadata_file)
            logger.info(f"Loaded {len(df)} document entries from metadata")
            return df
        except Exception as e:
            logger.error(f"Error loading metadata: {e}")
            return pd.DataFrame()
    
    @classmethod
    def load_all_documents(cls, base_path: Path, metadata_file: Path) -> List[Dict[str, Any]]:
        """Load all documents with metadata."""
        metadata_df = cls.load_metadata(metadata_file)
        documents = []
        
        for idx, row in metadata_df.iterrows():
            file_path = base_path / row['file_path']
            
            if not file_path.exists():
                logger.warning(f"File not found: {file_path}")
                continue
            
            logger.info(f"Loading document {idx + 1}/{len(metadata_df)}: {row['scheme_name']}")
            
            content = cls.load_document(file_path)
            
            if content:
                documents.append({
                    'content': content,
                    'metadata': {
                        'scheme_name': row['scheme_name'],
                        'state': row['state'],
                        'category': row['category'],
                        'doc_type': row['doc_type'],
                        'year': row['year'],
                        'source_domain': row['source_domain'],
                        'file_path': row['file_path']
                    }
                })
        
        logger.info(f"Successfully loaded {len(documents)} documents")
        return documents
