from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

load_dotenv()

from .routes import (
    auth, normal_quiz, adaptive_quiz, preset_quiz, profile,
    results, test_maker, questionnaire, ai_generation,
    question_tree, manage_users, scraper
)

app = FastAPI()

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(normal_quiz.router, prefix="/normal_quiz", tags=["normal_quiz"])
app.include_router(adaptive_quiz.router, prefix="/adaptive_quiz", tags=["adaptive_quiz"])
app.include_router(preset_quiz.router, prefix="/preset_quiz", tags=["preset_quiz"])
app.include_router(profile.router, prefix="/profile", tags=["profile"])
app.include_router(results.router, prefix="/results", tags=["results"])
app.include_router(test_maker.router, prefix="/test_maker", tags=["test_maker"])
app.include_router(questionnaire.router, prefix="/questionnaire", tags=["questionnaire"])
app.include_router(ai_generation.router, prefix="/ai_generation", tags=["ai_generation"])
app.include_router(question_tree.router, prefix="/question_tree", tags=["question_tree"])
app.include_router(manage_users.router, prefix="/manage_users", tags=["manage_users"])
app.include_router(scraper.router, prefix="/scraper", tags=["scraper"])

@app.get("/")
async def root():
    return {"message": "Welcome to KLIPSK API"}