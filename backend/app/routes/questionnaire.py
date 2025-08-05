from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from supabase import create_client
from typing import List
import os
from datetime import datetime
from pydantic import BaseModel
import pandas as pd
import io

from ..routes.auth import get_current_user
from ..schemas.ScraperSchema import ScrapedQuestion, ScrapingResponse, BulkAddResponse
from ..services.scraper_service import ScraperService

router = APIRouter()

# Initialize Supabase client
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

class AddQuestionRequest(BaseModel):
    subject: str
    question: str
    question_type: str = "MCQ"
    choices: List[str]
    correct_answer: str
    explanation: str = ""
    difficulty: str

@router.post("/add")
async def add_question(data: AddQuestionRequest, user: dict = Depends(get_current_user)):
    """Add a new question to the questionnaire"""
    try:
        # First insert into questionnaire table
        question_data = {
            "subject": data.subject,
            "question": data.question,
            "question_type": data.question_type,
            "choices": data.choices,
            "correct_answer": data.correct_answer,
            "explanation": data.explanation
        }
        
        question_response = supabase.from_("questionnaire").insert(question_data).execute()
        
        if not question_response.data:
            raise HTTPException(status_code=500, detail="Failed to insert question")

        # Get the generated question_id
        question_id = question_response.data[0]["question_id"]

        # Now insert into question_stats table
        stats_data = {
            "question_id": question_id,
            "difficulty": data.difficulty,
            "times_attempted": 0,
            "times_correct": 0
        }

        stats_response = supabase.from_("question_stats").insert(stats_data).execute()
        
        if not stats_response.data:
            # Rollback question insertion if stats insertion fails
            supabase.from_("questionnaire").delete().eq("question_id", question_id).execute()
            raise HTTPException(status_code=500, detail="Failed to insert question stats")

        return {
            "message": "Question added successfully",
            "question_id": question_id
        }

    except Exception as e:
        print(f"Error adding question: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/scrape", response_model=ScrapingResponse)
async def scrape_questions(user: dict = Depends(get_current_user)):
    """Scrape questions from the source website"""
    try:
        # Get existing questions for deduplication
        existing_questions = supabase.from_("questionnaire").select("question, choices").execute()
        
        if not existing_questions.data:
            existing_questions.data = []

        # Scrape questions
        scraped_questions, total_scraped = ScraperService.scrape_questions()
        
        # Filter out duplicates
        new_questions = ScraperService.check_duplicates(scraped_questions, existing_questions.data)

        return ScrapingResponse(
            new_questions=new_questions,
            matched_count=total_scraped - len(new_questions),
            total_scraped=total_scraped
        )

    except Exception as e:
        print(f"Error scraping questions: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/bulk-add", response_model=BulkAddResponse)
async def bulk_add_questions(questions: List[ScrapedQuestion], user: dict = Depends(get_current_user)):
    """Bulk insert scraped questions after review"""
    try:
        added_questions = []
        
        for q in questions:
            # Insert into questionnaire
            question_data = {
                "subject": q.subject,
                "question": q.question,
                "question_type": "MCQ",
                "choices": q.choices,
                "correct_answer": q.correct_answer,
                "explanation": q.explanation
            }
            
            question_response = supabase.from_("questionnaire").insert(question_data).execute()
            
            if not question_response.data:
                continue

            question_id = question_response.data[0]["question_id"]
            
            # Insert into question_stats
            stats_data = {
                "question_id": question_id,
                "difficulty": q.difficulty,
                "times_attempted": 0,
                "times_correct": 0
            }
            
            stats_response = supabase.from_("question_stats").insert(stats_data).execute()
            
            if stats_response.data:
                added_questions.append(question_id)
            else:
                # Rollback if stats insertion fails
                supabase.from_("questionnaire").delete().eq("question_id", question_id).execute()

        return BulkAddResponse(
            message=f"Successfully added {len(added_questions)} questions",
            added_question_ids=added_questions
        )

    except Exception as e:
        print(f"Error bulk adding questions: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/upload-spreadsheet")
async def upload_spreadsheet(
    file: UploadFile = File(...),
    subject_id: str = Form(...),
    user: dict = Depends(get_current_user)
):
    """
    Upload a spreadsheet (CSV/XLSX) to bulk add questions.
    Expected columns: question, option 1, option 2, option 3, option 4, correct answer, explanation, difficulty
    subject_id is provided as a form field (not in the spreadsheet)
    """
    try:
        # Read file into pandas DataFrame
        if file.filename.endswith(".csv"):
            content = await file.read()
            df = pd.read_csv(io.StringIO(content.decode("utf-8")))
        elif file.filename.endswith((".xlsx", ".xls")):
            content = await file.read()
            df = pd.read_excel(io.BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file type. Please upload a CSV or Excel file.")

        required_columns = [
            "question", "option 1", "option 2", "option 3", "option 4",
            "correct answer", "explanation", "difficulty"
        ]

        # --- Case-insensitive column mapping ---
        # Map all columns to lowercase for matching
        df.columns = [str(col).strip().lower() for col in df.columns]
        col_map = {col.lower(): col for col in df.columns}
        missing = [col for col in required_columns if col not in col_map]
        if missing:
            raise HTTPException(
                status_code=400,
                detail=f"Spreadsheet is missing required columns (case-insensitive match): {', '.join(missing)}. Found columns: {', '.join(df.columns)}"
            )

        # Validate rows
        invalid_rows = []
        questions_to_add = []
        stats_to_add = []
        for idx, row in df.iterrows():
            # Check for missing required fields (case-insensitive)
            if any(pd.isna(row[col_map[col]]) or str(row[col_map[col]]).strip() == "" for col in required_columns):
                invalid_rows.append(idx + 2)  # +2 for header and 0-index
                continue

            choices = [
                str(row[col_map["option 1"]]).strip(),
                str(row[col_map["option 2"]]).strip(),
                str(row[col_map["option 3"]]).strip(),
                str(row[col_map["option 4"]]).strip()
            ]
            question_data = {
                "subject_id": subject_id,  # Use the subject_id from the form field
                "question": str(row[col_map["question"]]).strip(),
                "question_type": "MCQ",
                "choices": choices,
                "correct_answer": str(row[col_map["correct answer"]]).strip(),
                "explanation": str(row[col_map["explanation"]]).strip()
            }
            questions_to_add.append(question_data)
            stats_to_add.append({
                # question_id will be filled after insertion
                "difficulty": str(row[col_map["difficulty"]]).strip(),
                "times_attempted": 0,
                "times_correct": 0
            })

        if invalid_rows:
            raise HTTPException(
                status_code=400,
                detail=f"Rows with missing/empty fields: {invalid_rows} (row numbers in spreadsheet)"
            )

        # Insert questions and stats
        added_questions = []
        for q_data, s_data in zip(questions_to_add, stats_to_add):
            question_response = supabase.from_("questionnaire").insert(q_data).execute()
            if not question_response.data:
                continue
            question_id = question_response.data[0]["question_id"]
            s_data["question_id"] = question_id
            stats_response = supabase.from_("question_stats").insert(s_data).execute()
            if stats_response.data:
                added_questions.append(question_id)
            else:
                # Rollback question if stats insert fails
                supabase.from_("questionnaire").delete().eq("question_id", question_id).execute()

        return {
            "message": f"Successfully added {len(added_questions)} questions.",
            "added_question_ids": added_questions
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error uploading spreadsheet: {e}")
        raise HTTPException(status_code=500, detail="Failed to process spreadsheet. " + str(e))