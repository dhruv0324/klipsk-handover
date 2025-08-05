from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel, EmailStr
from dotenv import load_dotenv
import os
from supabase import create_client
from fastapi.security import OAuth2PasswordBearer
from gotrue.errors import AuthApiError

# Load environment variables
load_dotenv()
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

# Initialize Supabase client
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# Create API Router
router = APIRouter()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

# Pydantic models
class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    contact_number: str
    username: str
    password: str
    role: str  # "student" or "test_maker"

class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    
async def get_current_user(token: str = Depends(oauth2_scheme)):
    if not token:
        raise HTTPException(status_code=401, detail="Token missing")

    try:
        response = supabase.auth.get_user(token)
        
        if not response.user:
            raise HTTPException(status_code=401, detail="User not found")
        
        return {
            "id": response.user.id,
            "email": response.user.email
        }
    except AuthApiError as e:
        if "token is expired" in str(e):
            raise HTTPException(
                status_code=401,
                detail="Token has expired. Please log in again."
            )
        raise HTTPException(status_code=401, detail="Invalid token")
    except Exception as e:
        print(f"Error in get_current_user: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/signup")
async def signup(user: SignupRequest):
    """Registers a user using Supabase authentication and stores their details in the database"""

    # Validate role
    if user.role not in ["student", "test_maker"]:
        raise HTTPException(status_code=400, detail="Invalid role. Must be 'student' or 'test_maker'.")

    # Check if the user already exists
    existing_user = supabase.table("users").select("id").eq("email", user.email).execute()
    if existing_user.data and len(existing_user.data) > 0:
        raise HTTPException(status_code=400, detail="User with this email already exists.")

    # Register user in Supabase Auth
    response = supabase.auth.sign_up({"email": user.email, "password": user.password})
    
    if getattr(response, "error", None):
        raise HTTPException(status_code=400, detail=response.error.message)

    # Get user ID from authentication response
    if not response.user:
        raise HTTPException(status_code=500, detail="Failed to retrieve user details from authentication service.")
    
    user_id = response.user.id

    # Determine approval status
    is_approved = True if user.role == "student" else False

    # Insert user details into 'users' table
    data = {
        "id": user_id,
        "name": user.name,
        "username": user.username,
        "email": user.email,
        "contact_number": user.contact_number,
        "role": user.role,
        "approved": is_approved
    }

    insert_response = supabase.table("users").insert(data).execute()

    # Check for error in the response object
    if hasattr(insert_response, "error") and insert_response.error:
        raise HTTPException(status_code=400, detail="Failed to insert user into database.")

    return {"message": "User registered successfully, pending admin approval" if not is_approved else "User registered successfully"}

@router.post("/login")
async def login(user: LoginRequest):
    """Authenticates user and returns a session token"""
    try:
        response = supabase.auth.sign_in_with_password({"email": user.email, "password": user.password})
        
        # Check if the response contains an error
        if hasattr(response, "error") and response.error:
            raise HTTPException(status_code=401, detail="Invalid email or password")

        # Ensure session exists
        if not response.session:
            raise HTTPException(status_code=401, detail="Invalid credentials")

        # Fetch user record from `users` table to check role and approval
        user_record = supabase.table("users").select("role, approved").eq("email", user.email).single().execute()
        if not user_record.data:
            raise HTTPException(status_code=404, detail="User record not found")

        role = user_record.data.get("role")
        approved = user_record.data.get("approved", True)

        if role == "test_maker" and not approved:
            raise HTTPException(status_code=403, detail="Your account is pending approval by an admin. Please wait for approval.")

        return {"message": "Login successful", "token": response.session.access_token}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f" {str(e)}")

@router.get("/user")
async def get_user(request: Request):
    """Fetch user details using authentication token"""
    try:
        token = request.headers.get("Authorization")

        # Check if token is valid
        if not token or not token.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="Invalid or missing token")

        token = token.split("Bearer ")[1]

        # Get user from Supabase Auth
        response = supabase.auth.get_user(token)

        if not response or not response.user:
            raise HTTPException(status_code=401, detail="Invalid token or user not found")

        auth_user = response.user

        # Fetch user record from `users` table
        user_record = supabase.table("users").select("role, name, approved").eq("email", auth_user.email).single().execute()

        # Debug: Print the full user record response
        print(f"User Record Response: {user_record}")

        if not user_record.data:
            raise HTTPException(status_code=404, detail=f"User record not found for email {auth_user.email}")

        user_data = user_record.data

        return {
            "id": auth_user.id, 
            "email": auth_user.email,
            "role": user_data.get("role", "unknown"),
            "name": user_data.get("name", "Unknown"),
            "approved": user_data.get("approved", True)
        }

    except HTTPException as http_exc:
        raise http_exc  # Preserve original error messages

    except Exception as e:
        print(f"Unexpected Error: {str(e)}")  # Debugging output
        raise HTTPException(status_code=500, detail=str(e))
        
@router.post("/signout")
async def signout(token: str = Depends(OAuth2PasswordBearer(tokenUrl="auth/login"))):
    """
    Signs out the user by revoking their session.
    """
    try:
        response = supabase.auth.sign_out()
        if response is not None and hasattr(response, "error") and response.error:
            raise HTTPException(status_code=400, detail="Signout failed")
        return {"message": "User signed out successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))