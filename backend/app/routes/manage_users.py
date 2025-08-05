from fastapi import APIRouter, Depends, HTTPException
from supabase import create_client
import os
from ..routes.auth import get_current_user

router = APIRouter()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

@router.get("/overview")
def get_users_overview(user: dict = Depends(get_current_user)):
    # Only allow admin to access
    # Fetch user role from DB to ensure up-to-date info
    db_user = supabase \
        .from_("users") \
        .select("role") \
        .eq("id", user["id"]) \
        .single() \
        .execute()
    if not db_user.data or db_user.data.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    # Fetch all users except admins
    response = supabase \
        .from_("users") \
        .select("id, name, email, role, approved") \
        .neq("role", "admin") \
        .order("created_at", desc=True) \
        .execute()
    if not response.data:
        return {"students": [], "test_makers": []}

    students = [u for u in response.data if u["role"] == "student"]
    test_makers = [u for u in response.data if u["role"] == "test_maker"]

    return {
        "students": students,
        "test_makers": test_makers
    }

@router.get("/user/{user_id}")
def get_user_details(user_id: str, user: dict = Depends(get_current_user)):
    # Only admin can access
    db_user = supabase \
        .from_("users") \
        .select("role") \
        .eq("id", user["id"]) \
        .single() \
        .execute()
    if not db_user.data or db_user.data.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    # Fetch user details
    response = supabase \
        .from_("users") \
        .select("id, name, email, role, approved") \
        .eq("id", user_id) \
        .single() \
        .execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="User not found")
    return response.data

@router.post("/user/{user_id}/approve")
def approve_test_maker(user_id: str, user: dict = Depends(get_current_user)):
    # Only admin can approve
    db_user = supabase \
        .from_("users") \
        .select("role") \
        .eq("id", user["id"]) \
        .single() \
        .execute()
    if not db_user.data or db_user.data.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    # Approve only test_maker
    user_resp = supabase \
        .from_("users") \
        .select("role, approved") \
        .eq("id", user_id) \
        .single() \
        .execute()
    if not user_resp.data or user_resp.data.get("role") != "test_maker":
        raise HTTPException(status_code=400, detail="Not a test_maker")
    if user_resp.data.get("approved"):
        return {"message": "Already approved"}
    update_resp = supabase \
        .from_("users") \
        .update({"approved": True}) \
        .eq("id", user_id) \
        .execute()
    return {"message": "Test maker approved"}

@router.delete("/user/{user_id}")
def remove_user(user_id: str, user: dict = Depends(get_current_user)):
    # Only admin can remove
    db_user = supabase \
        .from_("users") \
        .select("role") \
        .eq("id", user["id"]) \
        .single() \
        .execute()
    if not db_user.data or db_user.data.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    # Prevent removing admins
    user_resp = supabase \
        .from_("users") \
        .select("role") \
        .eq("id", user_id) \
        .single() \
        .execute()
    if not user_resp.data or user_resp.data.get("role") == "admin":
        raise HTTPException(status_code=400, detail="Cannot remove admin")
    supabase \
        .from_("users") \
        .delete() \
        .eq("id", user_id) \
        .execute()
    return {"message": "User removed"}
