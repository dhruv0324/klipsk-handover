from pydantic import BaseModel
from typing import List, Dict, Optional

class ScrapedQuestion(BaseModel):
    question: str
    question_type: str = "MCQ"  # Default to MCQ for backward compatibility
    choices: List[str]
    correct_answer: str
    explanation: str
    difficulty: str
    subject: str
    hash: str  # Keep hash for backward compatibility

class ScrapingResponse(BaseModel):
    new_questions: List[ScrapedQuestion]
    matched_count: int
    total_scraped: int

class BulkAddResponse(BaseModel):
    message: str
    added_question_ids: List[str]

# New schemas for URL-based scraping
class WebScrapedQuestion(BaseModel):
    question: str
    question_type: str
    choices: Optional[List[str]]
    correct_answer: str
    explanation: Optional[str]
    difficulty: Optional[str]
    subject: Optional[str]

class ScrapeUrlRequest(BaseModel):
    url: str

class ScrapeUrlResponse(BaseModel):
    questions: List[WebScrapedQuestion]
    excel_file: bytes