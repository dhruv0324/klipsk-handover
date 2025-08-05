from typing import List, Dict, Optional
from pydantic import BaseModel
from .QuizSubmissionBase import QuizSubmissionBase

class SubmitTestMakerQuizRequest(QuizSubmissionBase):
    quiz_name: str  # Additional field for test maker quizzes

    class Config:
        from_attributes = True