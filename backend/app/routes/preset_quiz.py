from fastapi import APIRouter, Depends, HTTPException, Query, Body, status
from supabase import create_client, Client
from typing import List
import os
from datetime import datetime, timedelta
from uuid import uuid4
from pydantic import BaseModel

from ..schemas.SubmitNormalQuiz import SubmitNormalQuizRequest
from ..routes.auth import get_current_user

router = APIRouter()

# Initialize Supabase client
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

class CreatePresetQuizRequest(BaseModel):
    quiz_name: str
    subject_id: str  # <-- use subject_id, not subject name
    difficulty: str
    question_ids: List[str]

class UpdatePresetQuizRequest(BaseModel):
    quiz_name: str
    difficulty: str
    question_ids: List[str]

@router.post("/create")
def create_preset_quiz(data: CreatePresetQuizRequest, user: dict = Depends(get_current_user)):
    """Create a new preset quiz"""
    try:
        quiz_id = str(uuid4())

        # Insert into quiz table
        quiz_response = supabase.from_("quiz").insert({
            "quiz_id": quiz_id,
            "quiz_name": data.quiz_name,
            "subject_id": data.subject_id,  # <-- use subject_id
            "difficulty": data.difficulty,
            "total_questions": len(data.question_ids)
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
        print(f"Error creating preset quiz: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/all")
def get_preset_quizzes(user: dict = Depends(get_current_user)):
    """Fetch all available preset quizzes"""
    try:
        # Join with subjects to get subject name
        response = supabase.from_("quiz").select(
            "*, subjects(id, name)"  # Include subject_id in response
        ).order("created_at", desc=True).execute()

        if not response.data:
            return []

        # Flatten subject info for frontend
        quizzes = []
        for quiz in response.data:
            subject_info = quiz.get("subjects", {})
            quiz["subject"] = subject_info.get("name")
            quiz["subject_id"] = subject_info.get("id")  # Include subject_id
            quizzes.append(quiz)

        return quizzes

    except Exception as e:
        print(f"Error fetching preset quizzes: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to fetch preset quizzes"
        )

@router.get("/{quiz_id}")
def get_preset_quiz(quiz_id: str, user: dict = Depends(get_current_user)):
    """Fetch a specific preset quiz and its questions"""
    try:
        # Get the quiz details and join with subjects to get subject name
        quiz_response = supabase.from_("quiz").select(
            "*, subjects(id, name)"  # Include subject_id in response
        ).eq("quiz_id", quiz_id).single().execute()

        if not quiz_response.data:
            raise HTTPException(status_code=404, detail="Quiz not found")

        quiz = quiz_response.data
        # Flatten subject info for frontend
        subject_info = quiz.get("subjects", {})
        quiz["subject"] = subject_info.get("name")
        quiz["subject_id"] = subject_info.get("id")  # Include subject_id

        # Get the question IDs from the quiz_questions junction table
        questions_response = supabase.from_("quiz_questions").select("question_id").eq("quiz_id", quiz_id).execute()

        if not questions_response.data:
            raise HTTPException(status_code=404, detail="No questions found for this quiz")

        # Extract question IDs
        question_ids = [item["question_id"] for item in questions_response.data]

        # Fetch the actual questions with their stats and all necessary fields
        questions_data = supabase.from_("questionnaire").select(
            "*, question_stats(*)"  # Get all question fields and stats
        ).in_("question_id", question_ids).execute()

        if not questions_data.data:
            raise HTTPException(status_code=404, detail="Questions not found in questionnaire")

        # Process questions to ensure all required fields are present
        questions = []
        for q in questions_data.data:
            if not q.get("question_stats"):
                q["question_stats"] = {
                    "difficulty": quiz["difficulty"],
                    "times_attempted": 0,
                    "times_correct": 0
                }
            questions.append(q)

        print(f"Returning quiz data: {quiz}")  # Debug log
        print(f"Returning questions: {questions}")  # Debug log

        return {
            "quiz": quiz,
            "questions": questions
        }

    except Exception as e:
        print(f"Error fetching preset quiz: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch preset quiz: {str(e)}"
        )

@router.post("/submit/{quiz_id}")
def submit_preset_quiz(quiz_id: str, data: SubmitNormalQuizRequest, user: dict = Depends(get_current_user)):
    """Submit a completed preset quiz attempt"""
    try:
        # First verify the quiz exists
        quiz_response = supabase.from_("quiz").select("*").eq("quiz_id", quiz_id).single().execute()
        if not quiz_response.data:
            raise HTTPException(status_code=404, detail="Quiz not found")

        # Add quiz attempt to user_quizzes table
        attempt_id = str(uuid4())
        quiz_data = {
            "attempt_id": attempt_id,
            "quiz_id": quiz_id,
            "user_id": user["id"],
            "quiz_type": "preset",
            "subject_id": data.subject_id,  # Changed from subject to subject_id
            "difficulty": data.difficulty,
            "total_questions": data.total_questions,
            "correct_answers": data.correct_answers,
            "percentage": data.percentage,
            "started_at": datetime.now().isoformat(),
            "completed_at": data.completed_at,
            "duration": data.duration,
            "attempt_status": data.attempt_status,
            "question_ids": data.question_ids,
            "question_durations": data.question_durations,
            "score_breakdown": data.score_breakdown,
            "marks_scored": data.marks_scored,
            "total_marks": data.total_marks,
            "correct_answers_map": data.correct_answers_map
        }

        # Insert into database
        insert_response = supabase.from_("user_quizzes").insert(quiz_data).execute()

        if not insert_response.data:
            raise HTTPException(status_code=500, detail="Failed to insert quiz result")

        # Update question stats for each attempted question
        for question_id, answer_data in data.correct_answers_map.items():
            # First get current stats
            stats_response = supabase.from_("question_stats").select("*").eq("question_id", question_id).execute()
            if not stats_response.data:
                continue
                
            current_stats = stats_response.data[0]
            times_attempted = current_stats["times_attempted"] + 1
            times_correct = current_stats["times_correct"]
            
            # Increment times_correct if answer was correct
            if answer_data["marked"] == answer_data["correct"]:
                times_correct += 1

            # Update the stats
            supabase.from_("question_stats").update({
                "times_attempted": times_attempted,
                "times_correct": times_correct
            }).eq("question_id", question_id).execute()

        attempt_id = insert_response.data[0]["attempt_id"]

        return {
            "message": "Quiz submitted successfully.",
            "attempt_id": attempt_id
        }

    except Exception as e:
        print(f"Error submitting preset quiz: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{quiz_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_preset_quiz(quiz_id: str, user: dict = Depends(get_current_user)):
    """Delete a preset quiz and its question associations"""
    try:
        # Optionally, check if user is allowed to delete (e.g., created_by)
        # Delete from quiz_questions first due to FK constraint
        supabase.from_("quiz_questions").delete().eq("quiz_id", quiz_id).execute()
        # Delete the quiz itself
        supabase.from_("quiz").delete().eq("quiz_id", quiz_id).execute()
        return
    except Exception as e:
        print(f"Error deleting preset quiz: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete quiz")

@router.get("/{quiz_id}/questions")
def get_quiz_question_ids(quiz_id: str, user: dict = Depends(get_current_user)):
    """Get all question IDs for a quiz"""
    try:
        response = supabase.from_("quiz_questions").select("question_id").eq("quiz_id", quiz_id).execute()
        if not response.data:
            return []
        return response.data
    except Exception as e:
        print(f"Error fetching quiz question IDs: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch quiz question IDs")

@router.put("/{quiz_id}/update")
def update_preset_quiz(quiz_id: str, data: UpdatePresetQuizRequest, user: dict = Depends(get_current_user)):
    """Update quiz name, difficulty, and questions (subject is not editable)"""
    try:
        # Update quiz name and difficulty
        quiz_update = supabase.from_("quiz").update({
            "quiz_name": data.quiz_name,
            "difficulty": data.difficulty,
            "total_questions": len(data.question_ids)
        }).eq("quiz_id", quiz_id).execute()

        if not quiz_update.data:
            raise HTTPException(status_code=404, detail="Quiz not found")

        # Remove all existing question associations
        supabase.from_("quiz_questions").delete().eq("quiz_id", quiz_id).execute()

        # Add new question associations
        quiz_questions = [
            {"quiz_id": quiz_id, "question_id": qid}
            for qid in data.question_ids
        ]
        if quiz_questions:
            questions_response = supabase.from_("quiz_questions").insert(quiz_questions).execute()
            if not questions_response.data:
                raise HTTPException(status_code=500, detail="Failed to update quiz questions")

        return {"message": "Quiz updated successfully"}
    except Exception as e:
        print(f"Error updating preset quiz: {e}")
        raise HTTPException(status_code=500, detail="Failed to update quiz")