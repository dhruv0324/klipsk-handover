from typing import List, Dict, Optional
from pydantic import BaseModel
from datetime import datetime
from uuid import UUID

class QuestionStats(BaseModel):
    difficulty: str
    times_attempted: int
    times_correct: int
    correct_percentage: float
    question_id: UUID

class QuestionDetail(BaseModel):
    question_id: UUID
    subject: str
    question: str
    question_type: str
    choices: List[str]
    correct_answer: str
    explanation: str
    created_at: datetime
    last_updated: datetime
    stats: QuestionStats

class QuestionTreeResponse(BaseModel):
    questions: List[QuestionDetail]
    total_count: int

class UpdateQuestionRequest(BaseModel):
    subject: Optional[str] = None
    question: Optional[str] = None
    choices: Optional[List[str]] = None
    correct_answer: Optional[str] = None
    explanation: Optional[str] = None
    difficulty: Optional[str] = None