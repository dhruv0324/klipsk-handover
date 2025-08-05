from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import UUID

class GenerateQuestionsRequest(BaseModel):
    subject_id: UUID
    difficulty: str = Field(pattern='^(Easy|Medium|Hard)$')
    numQuestions: int = Field(gt=0, le=15)
    question_type: str = Field(default="MCQ", pattern='^(MCQ|True/False|Fill-in-the-Blank)$')
    additional_info: Optional[str] = None

class GeneratedQuestion(BaseModel):
    subject_id: UUID
    question: str
    question_type: str = "MCQ"
    choices: List[str]
    correct_answer: str
    explanation: str = ""
    difficulty: str

class GenerateQuestionsResponse(BaseModel):
    questions: List[GeneratedQuestion]