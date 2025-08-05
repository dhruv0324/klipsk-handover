from fastapi import APIRouter, HTTPException, Request, Body
from typing import List
from ..schemas.AIGenerationSchema import GenerateQuestionsRequest, GenerateQuestionsResponse, GeneratedQuestion
from ..services.ai_generation_service import generate_questions_with_llama
import uuid
import os
import logging
from supabase import create_client, Client

router = APIRouter()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

@router.get("/subjects")
async def get_subject_tree():
    # Fetch all subjects and build a tree
    res = supabase.table("subjects").select("*").execute()
    if not hasattr(res, "data"):
        raise HTTPException(status_code=500, detail="Failed to fetch subjects")
    subjects = res.data

    # Build tree
    id_map = {s["id"]: {**s, "children": []} for s in subjects}
    root = []
    for s in subjects:
        if s["parent_id"]:
            id_map[s["parent_id"]]["children"].append(id_map[s["id"]])
        else:
            root.append(id_map[s["id"]])
    return root

@router.post("/generate", response_model=GenerateQuestionsResponse)
async def generate_questions(request: GenerateQuestionsRequest):
    if request.numQuestions > 15:
        raise HTTPException(status_code=400, detail="Maximum 15 questions can be generated at once")
    try:
        # Debug: log incoming request
        logging.info(f"GenerateQuestionsRequest: {request}")

        res = supabase.table("subjects").select("name").eq("id", str(request.subject_id)).single().execute()
        if not hasattr(res, "data") or not res.data:
            raise HTTPException(status_code=400, detail="Invalid subject_id")
        subject_name = res.data["name"]

        # Debug: log prompt params
        logging.info(f"Calling generate_questions_with_llama with subject={subject_name}, difficulty={request.difficulty}, num_questions={request.numQuestions}, question_type={request.question_type}, additional_info={request.additional_info}")

        questions = generate_questions_with_llama(
            subject=subject_name,
            difficulty=request.difficulty,
            num_questions=request.numQuestions,
            question_type=request.question_type,
            additional_info=request.additional_info,
            subject_id=request.subject_id
        )
        # No need to attach subject_id in a separate loop anymore
        return {"questions": questions}
    except Exception as e:
        logging.error(f"Error in /generate: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/store")
async def store_questions(questions: List[GeneratedQuestion]):
    try:
        for q in questions:
            question_id = str(uuid.uuid4())
            q_data = {
                "subject_id": str(q.subject_id),
                "question": q.question,
                "question_type": q.question_type,
                "choices": q.choices,
                "correct_answer": q.correct_answer,
                "explanation": q.explanation,
                "question_id": question_id
            }
            res1 = supabase.table("questionnaire").insert(q_data).execute()
            if hasattr(res1, "status_code") and res1.status_code >= 400:
                logging.error(f"Failed to insert into questionnaire: {res1.data}")
                raise Exception(f"Failed to insert into questionnaire: {res1.data}")

            fetch_res = supabase.table("questionnaire").select("question_id").eq("question_id", question_id).execute()
            if not hasattr(fetch_res, "data") or not fetch_res.data or len(fetch_res.data) == 0:
                logging.error(f"Questionnaire row not found for question_id {question_id}")
                raise Exception(f"Questionnaire row not found for question_id {question_id}")

            stats_data = {
                "difficulty": q.difficulty,
                "question_id": question_id
            }
            res2 = supabase.table("question_stats").insert(stats_data).execute()
            if hasattr(res2, "status_code") and res2.status_code >= 400:
                logging.error(f"Failed to insert into question_stats: {res2.data}")
                raise Exception(f"Failed to insert into question_stats: {res2.data}")
        return {"status": "success"}
    except Exception as e:
        logging.error(f"Error storing questions: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/subjects")
async def create_subject(
    name: str = Body(...),
    parent_id: str = Body(None)
):
    try:
        import uuid as uuid_lib
        subject_id = str(uuid_lib.uuid4())
        data = {
            "id": subject_id,
            "name": name,
            "parent_id": parent_id if parent_id else None
        }
        res = supabase.table("subjects").insert(data).execute()
        if hasattr(res, "status_code") and res.status_code >= 400:
            raise Exception(f"Failed to insert subject: {res.data}")
        return {"id": subject_id, "name": name, "parent_id": parent_id}
    except Exception as e:
        logging.error(f"Error creating subject: {e}")
        raise HTTPException(status_code=500, detail=str(e))
