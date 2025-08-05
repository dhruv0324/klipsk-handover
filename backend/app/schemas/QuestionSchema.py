from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from uuid import UUID


class QuestionOption(BaseModel):
    option: str


class QuestionStatsSchema(BaseModel):
    difficulty: str
    times_attempted: int
    times_correct: int
    correct_percentage: float

class QuestionSchema(BaseModel):
    question_id: UUID
    subject_id: UUID  # Add subject_id field
    subject: Optional[str] = None  # Make subject optional
    question: str
    question_type: str
    choices: List[str]
    correct_answer: str
    explanation: str
    created_at: Optional[datetime]
    last_updated: Optional[datetime]
    question_stats: QuestionStatsSchema  

    class Config:
        from_attributes = True