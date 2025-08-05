from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from ..routes.auth import get_current_user
from supabase import create_client
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

router = APIRouter()

class UpdateProfileRequest(BaseModel):
    name: str
    email: str
    contact_number: str

@router.get("/me")
def get_profile(user: dict = Depends(get_current_user)):
    try:
        response = supabase \
            .from_("users") \
            .select("*") \
            .eq("id", user["id"]) \
            .single() \
            .execute()

        if response.data is None:
            raise HTTPException(status_code=404, detail="User not found")

        return response.data

    except Exception as e:
        print(f"Error fetching profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch profile")

@router.put("/me")
async def update_profile(data: UpdateProfileRequest, user: dict = Depends(get_current_user)):
    try:
        print("User object in update_profile:", user)

        # Always fetch the user's role from the DB to ensure up-to-date info
        db_user = supabase \
            .from_("users") \
            .select("role") \
            .eq("id", user["id"]) \
            .execute()
        if not db_user.data or len(db_user.data) == 0 or "role" not in db_user.data[0]:
            raise HTTPException(status_code=403, detail="Not allowed to edit profile")
        role = db_user.data[0]["role"]

        if role not in ["student", "test_maker"]:
            raise HTTPException(status_code=403, detail="Not allowed to edit profile")

        update_data = {
            "name": data.name,
            "email": data.email,
            "contact_number": data.contact_number
        }
        response = supabase \
            .from_("users") \
            .update(update_data) \
            .eq("id", user["id"]) \
            .execute()

        if not response.data or len(response.data) == 0:
            raise HTTPException(status_code=404, detail="User not found")

        return response.data[0]

    except Exception as e:
        print(f"Error updating profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to update profile")

@router.get("/me/stats")
def get_student_stats(user: dict = Depends(get_current_user)):
    try:
        # Always fetch the user's role from the DB to ensure up-to-date info
        db_user = supabase \
            .from_("users") \
            .select("role") \
            .eq("id", user["id"]) \
            .execute()
        if not db_user.data or len(db_user.data) == 0 or "role" not in db_user.data[0]:
            raise HTTPException(status_code=403, detail="Not allowed to view stats")
        role = db_user.data[0]["role"]

        if role != "student":
            raise HTTPException(status_code=403, detail="Only students can view stats")

        # Fetch all quizzes taken by the student
        quizzes_resp = supabase \
            .from_("user_quizzes") \
            .select("*") \
            .eq("user_id", user["id"]) \
            .execute()
        quizzes = quizzes_resp.data or []

        num_tests = len(quizzes)
        total_marks = sum(q.get("marks_scored", 0) or 0 for q in quizzes)
        avg_score = round((total_marks / num_tests), 2) if num_tests > 0 else 0
        total_time_seconds = 0
        for q in quizzes:
            dur = q.get("duration")
            if dur:
                # duration is an interval string like '00:10:23'
                h, m, s = [int(x) for x in str(dur).split(":")]
                total_time_seconds += h * 3600 + m * 60 + s
        subjects = list({q.get("subject") for q in quizzes if q.get("subject")})

        return {
            "num_tests": num_tests,
            "total_marks": total_marks,
            "avg_score": avg_score,
            "total_time_seconds": total_time_seconds,
            "subjects_attempted": subjects
        }
    except Exception as e:
        print(f"Error fetching student stats: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch stats")

@router.get("/test")
def test_route():
    return {"message": "Profile router is working"}