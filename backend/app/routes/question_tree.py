from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
from ..schemas.QuestionTreeSchema import QuestionDetail, QuestionTreeResponse, UpdateQuestionRequest
from ..routes.auth import get_current_user
from supabase import create_client, Client
import os
from uuid import UUID

router = APIRouter()

# Initialize Supabase client
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

@router.get("/subjects/tree")
async def get_subject_tree(
    parent_id: Optional[str] = None,
    user_data: dict = Depends(get_current_user)
):
    """
    Returns the subject tree starting from parent_id (or root if None).
    """
    try:
        # Fetch all subjects
        subjects_resp = supabase.from_("subjects").select("*").execute()
        all_subjects = subjects_resp.data or []

        # Build id -> subject mapping
        subject_map = {sub["id"]: sub for sub in all_subjects}
        # Build parent_id -> children mapping
        children_map = {}
        for sub in all_subjects:
            pid = sub.get("parent_id")
            children_map.setdefault(pid, []).append(sub)

        def build_tree(node):
            children = children_map.get(node["id"], [])
            return {
                "id": node["id"],
                "name": node["name"],
                "children": [build_tree(child) for child in children]
            }

        if parent_id:
            # If parent_id is provided, return tree from that node
            parent = subject_map.get(parent_id)
            if not parent:
                return {"tree": []}
            tree = [build_tree(parent)]
        else:
            # Return tree starting from root nodes (nodes with no parent)
            root_nodes = children_map.get(None, [])
            tree = [build_tree(root) for root in root_nodes]

        return {"tree": tree}
    except Exception as e:
        print(f"Error fetching subject tree: {e}")
        raise HTTPException(status_code=500, detail=str(e))

def get_all_descendant_ids(subjects, parent_id):
    """
    Helper to get all descendant subject ids for a given parent_id.
    """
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

@router.get("/", response_model=QuestionTreeResponse)
async def get_questions(
    subject_id: Optional[str] = None,
    include_subcategories: Optional[bool] = False,
    difficulty: Optional[str] = None,
    user_data: dict = Depends(get_current_user)
):
    try:
        # Fetch all subjects if we need to include subcategories
        subject_ids = []
        if subject_id:
            if include_subcategories:
                subjects_resp = supabase.from_("subjects").select("id,parent_id").execute()
                all_subjects = subjects_resp.data or []
                descendant_ids = get_all_descendant_ids(all_subjects, subject_id)
                subject_ids = [subject_id] + descendant_ids
            else:
                subject_ids = [subject_id]

        response = supabase.from_("questionnaire").select(
            "*, question_stats(*), subject:subjects(name)"
        )
        if subject_ids:
            response = response.in_("subject_id", subject_ids)
        # Execute query
        result = response.execute()
        if not result.data:
            return QuestionTreeResponse(questions=[], total_count=0)

        # Transform the data to match the schema
        transformed_questions = []
        for q in result.data:
            # Move question_stats to stats field
            q["stats"] = q.pop("question_stats", [])
            if isinstance(q["stats"], list):
                if len(q["stats"]) > 0:
                    q["stats"] = {
                        "difficulty": q["stats"][0].get("difficulty", "Medium"),
                        "times_attempted": q["stats"][0].get("times_attempted", 0),
                        "times_correct": q["stats"][0].get("times_correct", 0),
                        "correct_percentage": q["stats"][0].get("correct_percentage", 0.0)
                    }
                else:
                    q["stats"] = {
                        "difficulty": "Medium",
                        "times_attempted": 0,
                        "times_correct": 0,
                        "correct_percentage": 0.0
                    }
            # Use subject name from join if available
            if "subject" in q and q["subject"]:
                q["subject"] = q["subject"]["name"]
            # Apply difficulty filter if provided
            if difficulty and q["stats"]["difficulty"] != difficulty:
                continue
            transformed_questions.append(q)

        return QuestionTreeResponse(
            questions=transformed_questions,
            total_count=len(transformed_questions)
        )
    except Exception as e:
        print(f"Error fetching questions: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{question_id}", response_model=QuestionDetail)
async def update_question(
    question_id: UUID,
    question_update: UpdateQuestionRequest,
    user_data: dict = Depends(get_current_user)
):
    try:
        # Update questionnaire table first
        question_data = {k: v for k, v in question_update.dict().items() 
                        if v is not None and k != "difficulty"}
        
        if question_data:
            question_response = supabase.from_("questionnaire").update(
                question_data
            ).eq("question_id", str(question_id)).execute()

            if not question_response.data:
                raise HTTPException(status_code=404, detail="Question not found")

        # Update question_stats if difficulty is provided
        if question_update.difficulty:
            stats_response = supabase.from_("question_stats").update({
                "difficulty": question_update.difficulty
            }).eq("question_id", str(question_id)).execute()

            if not stats_response.data:
                raise HTTPException(status_code=404, detail="Question stats not found")

        # Fetch the updated question
        response = supabase.from_("questionnaire").select(
            "*,stats:question_stats(*)"
        ).eq("question_id", str(question_id)).execute()

        if not response.data:
            raise HTTPException(status_code=404, detail="Failed to fetch updated question")

        # Transform the response
        question = response.data[0]
        stats = question.pop("stats")
        question["stats"] = stats[0] if stats else {
            "difficulty": "Medium",
            "times_attempted": 0,
            "times_correct": 0,
            "correct_percentage": 0,
            "question_id": question["question_id"]
        }

        return question

    except Exception as e:
        print(f"Error updating question: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{question_id}")
async def delete_question(
    question_id: UUID,
    user_data: dict = Depends(get_current_user)
):
    try:
        # Delete from question_stats first due to foreign key constraint
        stats_response = supabase.from_("question_stats").delete().eq("question_id", str(question_id)).execute()
        
        # Delete the question
        response = supabase.from_("questionnaire").delete().eq("question_id", str(question_id)).execute()

        if not response.data:
            raise HTTPException(status_code=404, detail="Question not found")

        return {"message": "Question deleted successfully"}

    except Exception as e:
        print(f"Error deleting question: {e}")
        raise HTTPException(status_code=500, detail=str(e))