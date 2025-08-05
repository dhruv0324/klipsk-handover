from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List
from uuid import uuid4
from pydantic import BaseModel
from ..routes.auth import get_current_user
import os
from supabase import create_client, Client
from datetime import datetime, timedelta
from ..schemas.SubmitTestMakerQuiz import SubmitTestMakerQuizRequest
from ..schemas.QuestionSchema import QuestionSchema

router = APIRouter()

# Initialize Supabase client
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

class CreateTestMakerQuizRequest(BaseModel):
    quiz_name: str
    subject: str
    difficulty: str
    question_ids: List[str]

@router.post("/create")
def create_test_maker_quiz(data: CreateTestMakerQuizRequest, user: dict = Depends(get_current_user)):
    """Create a new test maker quiz"""
    try:
        quiz_id = str(uuid4())
        
        # Insert into quiz table
        quiz_response = supabase.from_("quiz").insert({
            "quiz_id": quiz_id,
            "quiz_name": data.quiz_name,
            "subject": data.subject,
            "difficulty": data.difficulty,
            "total_questions": len(data.question_ids),
            "quiz_type": "test_maker",  # Add quiz type to distinguish
            "created_by": user["id"]    # Track who created the quiz
        }).execute()
        
        if not quiz_response.data:
            raise HTTPException(status_code=500, detail="Failed to create quiz")

        # Insert question associations
        quiz_questions = [
            {"quiz_id": quiz_id, "question_id": qid}
            for qid in data.question_ids
        ]
        
        questions_response = supabase.from_("quiz_questions").insert(quiz_questions).execute()
        
        if not questions_response.data:
            # Rollback quiz creation if questions association fails
            supabase.from_("quiz").delete().eq("quiz_id", quiz_id).execute()
            raise HTTPException(status_code=500, detail="Failed to associate questions with quiz")

        return {"quiz_id": quiz_id, "message": "Quiz created successfully"}
        
    except Exception as e:
        print(f"Error creating test maker quiz: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/questions")
def get_questions(subject: str = Query(None), subject_id: str = Query(None), user: dict = Depends(get_current_user)):
    """
    Fetch questions by subject name or subject_id.
    """
    try:
        # If subject_id is provided, use it directly
        if subject_id:
            questions_response = supabase.from_("questionnaire").select("*").eq("subject_id", subject_id).execute()
        # If subject name is provided, look up subject_id first
        elif subject:
            subject_row = supabase.from_("subjects").select("id").eq("name", subject).single().execute()
            if not subject_row.data:
                raise HTTPException(status_code=404, detail="Subject not found")
            sid = subject_row.data["id"]
            questions_response = supabase.from_("questionnaire").select("*").eq("subject_id", sid).execute()
        else:
            # Return all questions if no filter
            questions_response = supabase.from_("questionnaire").select("*").execute()

        if not questions_response.data:
            return {"questions": []}
        return {"questions": questions_response.data}
    except Exception as e:
        print(f"Error fetching questions: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch questions")

@router.post("/submit/{quiz_id}")
def submit_test_maker_quiz(quiz_id: str, data: SubmitTestMakerQuizRequest, user: dict = Depends(get_current_user)):
    """Submit a test maker quiz attempt"""
    try:
        # Verify the quiz exists
        quiz_response = supabase.from_("quiz").select("*").eq("quiz_id", quiz_id).single().execute()
        if not quiz_response.data:
            raise HTTPException(status_code=404, detail="Quiz not found")

        # Calculate timestamps
        end_time = datetime.fromisoformat(data.completed_at.replace("Z", "+00:00"))
        start_time = end_time - timedelta(seconds=data.duration)

        # Create the payload
        insert_payload = {
            "user_id": user["id"],
            "quiz_id": quiz_id,
            "quiz_type": "test_maker",
            "quiz_name": data.quiz_name,
            "subject": data.subject,
            "difficulty": data.difficulty.lower(),
            "total_questions": data.total_questions,
            "correct_answers": data.correct_answers,
            "percentage": data.percentage,
            "started_at": start_time.isoformat(),
            "completed_at": end_time.isoformat(),
            "duration": str(timedelta(seconds=data.duration)),
            "attempt_status": data.attempt_status,
            "question_ids": data.question_ids,
            "question_durations": data.question_durations,
            "score_breakdown": data.score_breakdown,
            "marks_scored": data.marks_scored,
            "total_marks": data.total_marks,
            "correct_answers_map": data.correct_answers_map
        }

        # Insert into database
        insert_response = supabase.from_("user_quizzes").insert(insert_payload).execute()

        if not insert_response.data:
            raise HTTPException(status_code=500, detail="Failed to insert quiz result")

        attempt_id = insert_response.data[0]["attempt_id"]

        return {
            "message": "Test maker quiz submitted successfully.",
            "attempt_id": attempt_id
        }

    except Exception as e:
        print(f"Error submitting test maker quiz: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/my-quizzes")
def get_test_maker_quizzes(user: dict = Depends(get_current_user)):
    """Fetch all quizzes created by the test maker"""
    try:
        response = supabase.from_("quiz").select("*").eq("created_by", user["id"]).eq("quiz_type", "test_maker").order("created_at", desc=True).execute()
        
        if not response.data:
            return []

        return response.data
        
    except Exception as e:
        print(f"Error fetching test maker quizzes: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to fetch test maker quizzes"
        )