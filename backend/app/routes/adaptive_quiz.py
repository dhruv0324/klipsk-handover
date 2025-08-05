from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel
from supabase import create_client, Client
from typing import List, Dict, Optional
import random
import os
from datetime import datetime, timedelta
import pytz

from ..schemas.QuestionSchema import QuestionSchema
from ..schemas.SubmitAdaptiveQuiz import SubmitAdaptiveQuizRequest
from ..routes.auth import get_current_user  

router = APIRouter()

# Initialize Supabase client
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)


@router.get("/question-pool", response_model=List[QuestionSchema])
def get_question_pool(
    subject_id: str = Query(...),
    include_subcategories: bool = Query(True),
    user: dict = Depends(get_current_user)
):
    try:
        def get_all_descendant_ids(subjects, parent_id):
            """Helper to get all descendant subject ids for a given parent_id."""
            id_map = {}
            for sub in subjects:
                id_map.setdefault(sub.get("parent_id"), []).append(sub["id"])
            result = []
            stack = [parent_id]
            while stack:
                current = stack.pop()
                children = id_map.get(current, [])
                result.extend(children)
                stack.extend(children)
            return result

        # Get subject IDs to include in the query
        subject_ids = [subject_id]
        if include_subcategories:
            # Fetch all subjects to build the hierarchy
            subjects_resp = supabase.from_("subjects").select("id,parent_id").execute()
            all_subjects = subjects_resp.data or []
            descendant_ids = get_all_descendant_ids(all_subjects, subject_id)
            subject_ids.extend(descendant_ids)

        def fetch_questions_by_difficulty(difficulty: str, limit: int):
            # First get all questions for the subjects
            response = supabase.from_("questionnaire").select(
                "*, subjects(name), question_stats!inner(*)"
            ).in_("subject_id", subject_ids).execute()
            
            if not response.data:
                return []

            questions = []
            for q in response.data:
                # Extract subject name from the join
                q["subject"] = q["subjects"]["name"] if q["subjects"] else None
                del q["subjects"]

                # Keep question_stats field name instead of transforming to stats
                stats = q["question_stats"]
                if stats:
                    q["question_stats"] = {
                        "difficulty": stats["difficulty"],
                        "times_attempted": stats["times_attempted"],
                        "times_correct": stats["times_correct"],
                        "correct_percentage": stats["correct_percentage"]
                    }
                else:
                    q["question_stats"] = {
                        "difficulty": "Medium",
                        "times_attempted": 0,
                        "times_correct": 0,
                        "correct_percentage": 0
                    }

                questions.append(q)

            # Filter by difficulty
            filtered = [q for q in questions if q["question_stats"]["difficulty"] == difficulty]

            if len(filtered) < limit:
                raise HTTPException(
                    status_code=400,
                    detail=f"Not enough {difficulty} questions for the selected subjects"
                )
            
            return random.sample(filtered, limit)

        easy_qs = fetch_questions_by_difficulty("Easy", 10)
        medium_qs = fetch_questions_by_difficulty("Medium", 10)
        hard_qs = fetch_questions_by_difficulty("Hard", 10)

        final_pool = easy_qs + medium_qs + hard_qs
        random.shuffle(final_pool)

        return final_pool

    except Exception as e:
        print(f"Error fetching question pool: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/submit")
def submit_adaptive_quiz(data: SubmitAdaptiveQuizRequest, user: dict = Depends(get_current_user)):
    try:
        start_time = datetime.fromisoformat(data.completed_at.replace("Z", "+00:00")) - timedelta(seconds=data.duration)
        end_time = datetime.fromisoformat(data.completed_at.replace("Z", "+00:00"))

        insert_payload = {
            "user_id": user["id"],
            "quiz_type": data.quiz_type,
            "subject_id": data.subject_id,  # Changed from subject to subject_id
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
        raise HTTPException(status_code=500, detail="Failed to submit adaptive quiz.")
