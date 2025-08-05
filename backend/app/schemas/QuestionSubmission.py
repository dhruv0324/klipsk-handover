from pydantic import BaseModel
from typing import List
from uuid import UUID
from datetime import datetime

class Answer(BaseModel):
    question_id: UUID
    selected_answer: str
    correct_answer: str
    difficulty: str

class QuestionSubmission(BaseModel):
    user_id: UUID
    subject: str
    started_at: datetime
    answers: List[Answer]
