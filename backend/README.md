# KLIPSK Backend

This directory contains the backend server implementation for KLIPSK, built with FastAPI and Supabase.

## Directory Structure

```
backend/
├── app/
│   ├── routes/         # API endpoints
│   ├── schemas/        # Data models and validation
│   ├── services/       # Business logic
│   └── main.py        # Application entry point
```

## Routes

### Authentication (`routes/auth.py`)
- **POST `/auth/signup`**: User registration
  - Called from: Frontend signup page (`/signup`)
  - Handles both student and test maker registration with approval flow
- **POST `/auth/login`**: User authentication
  - Called from: Frontend login page (`/login`)
  - Returns JWT token for authenticated requests
- **GET `/auth/user`**: Get current user details
  - Called from: Multiple frontend components for user info
- **POST `/auth/signout`**: User logout
  - Called from: Frontend navigation component

### AI Generation (`routes/ai_generation.py`)
- **GET `/ai_generation/subjects`**: Get subject tree
  - Called from: AI Question Generator page for subject selection
- **POST `/ai_generation/generate`**: Generate questions using AI
  - Called from: AI Question Generator page when generating questions
- **POST `/ai_generation/store`**: Store generated questions
  - Called from: AI Question Generator page when saving questions
- **POST `/ai_generation/subjects`**: Create new subject
  - Called from: AI Question Generator page when creating new subjects

### Adaptive Quiz (`routes/adaptive_quiz.py`)
- **GET `/adaptive_quiz/question-pool`**: Get questions for adaptive quiz
  - Called from: Adaptive Quiz page when starting quiz
- **POST `/adaptive_quiz/submit`**: Submit adaptive quiz attempt
  - Called from: Adaptive Quiz page when submitting answers

### Normal Quiz (`routes/normal_quiz.py`)
- **GET `/normal_quiz/questions`**: Get questions for normal quiz
  - Called from: Normal Quiz page when starting quiz
- **POST `/normal_quiz/submit`**: Submit normal quiz attempt
  - Called from: Normal Quiz page when submitting answers

### Preset Quiz (`routes/preset_quiz.py`)
- **GET `/preset_quiz/{quiz_id}`**: Get specific preset quiz
  - Called from: Take Preset Quiz page
- **POST `/preset_quiz/submit/{quiz_id}`**: Submit preset quiz attempt
  - Called from: Take Preset Quiz page when submitting answers

### Question Tree (`routes/question_tree.py`)
- **GET `/question_tree/subjects/tree`**: Get hierarchical subject tree
  - Called from: Question Tree page for visualization
- **GET `/question_tree/`**: Get questions with tree structure
  - Called from: Question Tree page for question management
- **PUT `/question_tree/{question_id}`**: Update question
  - Called from: Question Tree page when editing questions
- **DELETE `/question_tree/{question_id}`**: Delete question
  - Called from: Question Tree page when removing questions

### Questionnaire (`routes/questionnaire.py`)
- **POST `/questionnaire/add`**: Add new question manually
  - Called from: Manual Question Entry page
- **POST `/questionnaire/bulk-add`**: Add multiple questions
  - Called from: Web Scraper page and spreadsheet upload
- **POST `/questionnaire/upload`**: Upload questions via spreadsheet
  - Called from: Question Bank page spreadsheet upload

### Results (`routes/results.py`)
- **GET `/results/user`**: Get user's quiz results
  - Called from: User Results page
- **GET `/results/{attempt_id}`**: Get specific quiz result
  - Called from: Quiz Result page

### Web Scraper (`routes/scraper.py`)
- **POST `/scraper/scrape`**: Scrape questions from URL
  - Called from: Web Scraper page

## Schemas

### AI Generation Schemas (`schemas/AIGenerationSchema.py`)
- `GenerateQuestionsRequest`: Request model for AI question generation
- `GeneratedQuestion`: Model for AI-generated question
- `GenerateQuestionsResponse`: Response model for generated questions

### Question Schemas (`schemas/QuestionSchema.py`)
- `QuestionOption`: Model for question options
- `QuestionStatsSchema`: Model for question statistics
- `QuestionSchema`: Base model for questions

### Quiz Submission Schemas
- `QuizSubmissionBase` (`schemas/QuizSubmissionBase.py`): Base model for all quiz submissions
- `SubmitNormalQuizRequest` (`schemas/SubmitNormalQuiz.py`): Normal quiz submission
- `SubmitAdaptiveQuizRequest` (`schemas/SubmitAdaptiveQuiz.py`): Adaptive quiz submission
- `SubmitTestMakerQuizRequest` (`schemas/SubmitTestMakerQuiz.py`): Test maker quiz submission

### Question Tree Schemas (`schemas/QuestionTreeSchema.py`)
- `QuestionStats`: Model for question statistics in tree view
- `QuestionDetail`: Detailed question model for tree view
- `QuestionTreeResponse`: Response model for question tree
- `UpdateQuestionRequest`: Model for question updates

## Services

### AI Generation Service (`services/ai_generation_service.py`)
- `generate_questions_with_llama`: Generates questions using LLaMA model
  - Used by: AI Generation route for question generation

### Web Scraper Service (`services/scraper_service.py`)
- `scrape_questions`: Scrapes questions from provided URL
  - Used by: Web Scraper route for question extraction

## Environment Variables

The backend requires the following environment variables:
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_KEY`: Supabase project API key
- `TOGETHER_API_KEY`: Together AI API key for LLaMA model

## Database Tables

The application uses the following Supabase tables:
- `users`: User information and roles
- `subjects`: Subject hierarchy
- `questionnaire`: Question bank
- `question_stats`: Question statistics
- `user_quizzes`: Quiz attempts and results
- `quiz`: Preset quiz definitions 