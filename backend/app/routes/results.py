from fastapi import APIRouter, HTTPException, Depends
from dotenv import load_dotenv
import os
from supabase import create_client
from ..routes.auth import get_current_user 
from typing import List
from datetime import datetime

# Load environment variables
load_dotenv()
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

# Initialize Supabase client
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# Create API Router
router = APIRouter()

@router.get("/user")
def get_user_quiz_results(user: dict = Depends(get_current_user)):
    try:
        results = supabase \
            .from_("user_quizzes") \
            .select("*, subjects(name)") \
            .eq("user_id", user["id"]) \
            .order("completed_at", desc=True) \
            .execute()

        if not results.data:
            return []

        # Get all quiz_ids from preset quizzes to fetch their names in one query
        preset_quiz_ids = [
            result["quiz_id"] 
            for result in results.data 
            if result["quiz_type"] == "preset" and result["quiz_id"]
        ]
        
        # Fetch quiz names if there are any preset quizzes
        quiz_names = {}
        if preset_quiz_ids:
            quiz_response = supabase \
                .from_("quiz") \
                .select("quiz_id,quiz_name") \
                .in_("quiz_id", preset_quiz_ids) \
                .execute()
            
            if quiz_response.data:
                quiz_names = {
                    quiz["quiz_id"]: quiz["quiz_name"] 
                    for quiz in quiz_response.data
                }

        # Format the results
        formatted_results = []
        for result in results.data:
            formatted_result = {
                "attempt_id": result["attempt_id"],
                "quiz_type": result["quiz_type"],
                "quiz_id": result["quiz_id"],
                "quiz_name": quiz_names.get(result["quiz_id"]) if result["quiz_type"] == "preset" else None,
                "subject": result["subjects"]["name"] if result["subjects"] else "Unknown Subject",
                "subject_id": result["subject_id"],
                "difficulty": result["difficulty"],
                "total_questions": result["total_questions"],
                "correct_answers": result["correct_answers"],
                "percentage": result["percentage"],
                "started_at": result["started_at"],
                "completed_at": result["completed_at"],
                "duration": result["duration"],
                "attempt_status": result["attempt_status"],
                "marks_scored": result["marks_scored"],
                "total_marks": result["total_marks"],
                "score_breakdown": result["score_breakdown"]
            }
            formatted_results.append(formatted_result)

        return formatted_results

    except Exception as e:
        print(f"Error fetching user results: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch user quiz results: {str(e)}"
        )

@router.get("/{attempt_id}")
def get_quiz_result(attempt_id: str, user: dict = Depends(get_current_user)):
    try:
        # First check if the quiz attempt exists
        result = supabase \
            .from_("user_quizzes") \
            .select("*, subjects(name)") \
            .eq("attempt_id", attempt_id) \
            .execute()

        if not result.data:
            raise HTTPException(status_code=404, detail="Quiz attempt not found")

        quiz_data = result.data[0]

        # Verify user access
        if quiz_data["user_id"] != user["id"]:
            raise HTTPException(status_code=403, detail="You don't have permission to view this result")

        # Add subject name to the response
        quiz_data["subject"] = quiz_data["subjects"]["name"] if quiz_data["subjects"] else "Unknown Subject"
        del quiz_data["subjects"]  # Remove the nested subjects object

        # If it's a preset quiz, fetch the quiz name
        if quiz_data["quiz_type"] == "preset" and quiz_data["quiz_id"]:
            quiz_response = supabase \
                .from_("quiz") \
                .select("quiz_name") \
                .eq("quiz_id", quiz_data["quiz_id"]) \
                .execute()
            
            if quiz_response.data:
                quiz_data["quiz_name"] = quiz_response.data[0]["quiz_name"]

        # Extract question IDs
        question_ids = quiz_data.get("question_ids", [])

        if not isinstance(question_ids, list):
            raise HTTPException(status_code=500, detail="Invalid format for question_ids")

        # Fetch questions from questionnaire table WITH question_stats
        question_result = supabase \
            .from_("questionnaire") \
            .select("*, question_stats(*)") \
            .in_("question_id", question_ids) \
            .execute()

        if not question_result.data:
            raise HTTPException(status_code=500, detail="Failed to fetch questions")

        # Add questions to the quiz result
        quiz_data["questions"] = question_result.data

        return quiz_data

    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"Error fetching result: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch quiz result: {str(e)}"
        )


