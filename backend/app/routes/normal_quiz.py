from fastapi import APIRouter, Depends, HTTPException, Query, Body
from supabase import create_client, Client
from typing import List
import random
import os
from datetime import datetime, timedelta
import pytz

from ..schemas.QuestionSchema import QuestionSchema
from ..schemas.SubmitNormalQuiz import SubmitNormalQuizRequest
from ..routes.auth import get_current_user

router = APIRouter()

# Initialize Supabase client
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

def get_all_child_subjects(subject_id: str) -> List[str]:
    """Recursively get all child subject IDs including the parent ID"""
    try:
        # Get immediate children
        response = supabase.from_("subjects").select("id").eq("parent_id", subject_id).execute()
        child_ids = [row["id"] for row in (response.data or [])]
        
        # Recursively get children of children
        all_ids = [subject_id]  # Include the parent ID
        for child_id in child_ids:
            all_ids.extend(get_all_child_subjects(child_id))
        
        return all_ids
    except Exception as e:
        print(f"Error getting child subjects: {e}")
        return [subject_id]  # Return just the parent ID if there's an error

@router.get("/questions", response_model=List[QuestionSchema])
def get_questions(
    subject_id: str = Query(...),
    difficulty: str = Query(...),
    count: int = Query(10, ge=1, le=15),
    user: dict = Depends(get_current_user)
):
    try:
        # Get all subject IDs (selected subject and its children)
        subject_ids = get_all_child_subjects(subject_id)
        
        # Get questions from the subject and all its subcategories
        response = supabase.from_("questionnaire").select(
            "*, question_stats(*), subjects!inner(*)"
        ).in_("subject_id", subject_ids).execute()
        
        questions = response.data or []
        
        # Filter questions by difficulty
        filtered_questions = [
            {
                **q,
                'subject': q.get('subjects', {}).get('name'),  # Get subject name from joined subjects table
                'subject_id': q.get('subject_id')  # Ensure subject_id is included
            }
            for q in questions 
            if q.get("question_stats", {}).get("difficulty") == difficulty
        ]
        
        if len(filtered_questions) < count:
            raise HTTPException(
                status_code=400,
                detail=f"Not enough {difficulty} questions for the selected subject and its subcategories"
            )
        
        # Randomly select the requested number of questions
        selected_questions = random.sample(filtered_questions, count)
        
        return selected_questions

    except Exception as e:
        print(f"Error fetching questions: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch questions.")

@router.post("/submit")
def submit_normal_quiz(data: SubmitNormalQuizRequest, user: dict = Depends(get_current_user)):
    try:
        start_time = datetime.fromisoformat(data.completed_at.replace("Z", "+00:00")) - timedelta(seconds=data.duration)
        end_time = datetime.fromisoformat(data.completed_at.replace("Z", "+00:00"))

        insert_payload = {
            "user_id": user["id"],
            "quiz_type": data.quiz_type,
            "subject_id": data.subject_id,
            "difficulty": data.difficulty,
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

        # Insert quiz result
        insert_response = supabase.from_("user_quizzes").insert(insert_payload).execute()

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
        print(f"Error submitting quiz: {e}")
        raise HTTPException(status_code=500, detail=str(e))