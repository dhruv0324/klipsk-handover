import requests
from bs4 import BeautifulSoup
from typing import List, Dict
import json
import os
import logging
from io import BytesIO
import pandas as pd

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class ScraperService:
    @staticmethod
    def scrape_url(url: str) -> str:
        """Simply scrape all text content from the URL"""
        try:
            logger.info(f"Starting to scrape URL: {url}")
            response = requests.get(url, timeout=30)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.text, 'html.parser')
            
            # Remove script, style, and nav elements
            for element in soup(['script', 'style', 'nav', 'header', 'footer']):
                element.decompose()
            
            # Get text content
            text = soup.get_text(separator='\n', strip=True)
            
            # Log the raw scraped content
            logger.info("Raw scraped content:")
            logger.info("=" * 50)
            logger.info(text)
            logger.info("=" * 50)
            logger.info(f"Scraped {len(text)} characters of text")
            
            return text
            
        except requests.RequestException as e:
            logger.error(f"Request failed: {str(e)}")
            raise Exception(f"Failed to fetch URL: {str(e)}")
        except Exception as e:
            logger.error(f"Scraping failed: {str(e)}")
            raise Exception(f"Failed to scrape URL: {str(e)}")

    @staticmethod
    def process_with_llm(text: str) -> List[Dict]:
        """Format the scraped text into structured questions"""
        try:
            logger.info("Starting LLM processing")
            
            # Split text into chunks if too long
            max_length = 8000
            if len(text) > max_length:
                chunks = text[:max_length]
                logger.warning(f"Text truncated from {len(text)} to {len(chunks)} characters")
                text = chunks

            prompt = f"""Below is text content scraped from a quiz website. Format any questions and answers you find into a structured format.

DO NOT create new questions or modify the existing ones. Simply extract and format the questions exactly as they appear in the text.

Text to process:
{text}

For each question you find, format it as follows:
{{
    "question": "The exact question text as it appears",
    "question_type": "MCQ" if it has multiple choices, "True/False" if it's true/false, or "Fill-in-the-Blank" for other types,
    "choices": ["exact choice 1", "exact choice 2", etc.] (only for MCQ, otherwise null),
    "correct_answer": "The exact correct answer as it appears",
    "explanation": "The explanation if provided, otherwise null",
    "difficulty": "The difficulty if specified, otherwise null",
    "subject": "The subject if specified, otherwise null"
}}

Return the questions as a JSON array. Only include questions where you can clearly identify both the question and its correct answer in the text."""

            try:
                from together import Together
                api_key = os.getenv("TOGETHER_API_KEY")
                if not api_key:
                    raise ValueError("TOGETHER_API_KEY environment variable not set")
                    
                client = Together(api_key=api_key)
                logger.info("Successfully initialized Together client")
                
                response = client.chat.completions.create(
                    model="meta-llama/Llama-3.3-70B-Instruct-Turbo-Free",
                    messages=[
                        {"role": "system", "content": "You are a quiz formatter. Extract and format questions exactly as they appear in the text."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.1  # Very low temperature for consistent formatting
                )
                content = response.choices[0].message.content.strip()
                
                # Log the LLM response
                logger.info("Raw LLM response:")
                logger.info("=" * 50)
                logger.info(content)
                logger.info("=" * 50)
                
                # Try to find JSON in the response
                try:
                    # Look for array start/end if there's extra text
                    start_idx = content.find('[')
                    end_idx = content.rfind(']') + 1
                    if start_idx != -1 and end_idx > start_idx:
                        content = content[start_idx:end_idx]
                    
                    questions = json.loads(content)
                    if not isinstance(questions, list):
                        logger.error("LLM response is not a list")
                        return []
                        
                    # Validate each question has required fields
                    validated_questions = []
                    for q in questions:
                        if all(key in q for key in ["question", "correct_answer"]):
                            validated_questions.append(q)
                            
                    logger.info(f"Successfully extracted {len(validated_questions)} questions")
                    
                    # Log the formatted questions
                    logger.info("Formatted questions:")
                    logger.info("=" * 50)
                    for i, q in enumerate(validated_questions, 1):
                        logger.info(f"Question {i}:")
                        logger.info(json.dumps(q, indent=2))
                    logger.info("=" * 50)
                    
                    return validated_questions
                except json.JSONDecodeError as e:
                    logger.error(f"Failed to parse JSON: {str(e)}")
                    logger.error(f"Content causing error: {content}")
                    return []
                    
            except ImportError:
                logger.error("Failed to import Together package")
                raise Exception("LLM service not properly configured")
            except Exception as e:
                logger.error(f"LLM processing failed: {str(e)}")
                raise Exception(f"Failed to process text with LLM: {str(e)}")
        except Exception as e:
            logger.error(f"Process with LLM failed: {str(e)}")
            raise

    @staticmethod
    def create_excel(questions: List[Dict]) -> BytesIO:
        """Create an Excel file from the questions"""
        try:
            logger.info("Starting Excel file creation")
            
            if not questions:
                raise ValueError("No valid questions to export")
                
            df = pd.DataFrame(questions)
            
            # Convert choices list to string if present
            if 'choices' in df.columns:
                df['choices'] = df['choices'].apply(lambda x: json.dumps(x) if x else None)
            
            # Create Excel file in memory
            excel_file = BytesIO()
            df.to_excel(excel_file, index=False)
            excel_file.seek(0)
            
            logger.info("Successfully created Excel file")
            return excel_file
        except Exception as e:
            logger.error(f"Excel creation failed: {str(e)}")
            raise Exception(f"Failed to create Excel file: {str(e)}")