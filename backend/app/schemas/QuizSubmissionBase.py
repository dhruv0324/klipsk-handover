from typing import List, Dict, Optional
from pydantic import BaseModel
from uuid import UUID

class QuizSubmissionBase(BaseModel):
    quiz_type: str
    subject_id: str
    difficulty: str
    total_questions: int
    correct_answers: int
    percentage: float
    duration: int  # seconds
    completed_at: str
    attempt_status: str
    question_ids: List[str]
    question_durations: Dict[str, int]
    score_breakdown: Dict[str, Dict[str, int]]
    marks_scored: float
    total_marks: float
    correct_answers_map: Dict[str, Dict[str, Optional[str]]]

    class Config:
        from_attributes = True 