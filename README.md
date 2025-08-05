# KLIPSK - Knowledge and Learning Interactive Platform 

KLIPSK is a comprehensive educational platform designed to enhance learning through interactive quizzes and adaptive assessments. The platform supports multiple question types, AI-powered question generation, and detailed performance analytics.

## Getting Started

1. Clone the repository:
   ```bash
   git clone [github repo url]
   cd KLIPSK-Capstone
   ```

2. Set up the backend:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. Set up the frontend:
   ```bash
   cd frontend
   npm install
   ```

4. Configure environment variables:
   - Backend (.env):
     ```
     # Supabase Configuration
     SUPABASE_URL=your_supabase_url
     SUPABASE_KEY=your_supabase_key

     # AI Configuration
     TOGETHER_API_KEY=your_together_api_key

5. Start the development servers:
   - Backend:
     ```bash
     cd backend
     uvicorn app.main:app --reload
     ```
   - Frontend:
     ```bash
     cd frontend
     npm run dev
     ```

## Important Notes

1. **AI Model**: The application currently uses LLaMA 3.3 70B Instruct Turbo from Together AI for question generation and web scraping. This choice was made for simplicity and because it offers a free tier. The model can be upgraded to more powerful alternatives (like GPT-4) in the future by modifying the AI generation service.

2. **Supabase Setup**: 
   - The application requires a Supabase project
   - Database schema is automatically managed through Supabase
   - Ensure proper role-based access control in Supabase dashboard
   - When transferring to a new organization, add them as collaborators in Supabase

3. **Running Requirements**:
   - Python 3.10 or higher
   - Node.js 16 or higher
   - Modern web browser (Chrome, Firefox, Safari, Edge)
   - Stable internet connection for AI features

4. **Browser Support**:
   - The application is optimized for modern browsers
   - Ensure JavaScript is enabled
   - Recommended minimum screen resolution: 1280x720

## Features

- **Multiple Quiz Types**
  - Normal Quiz: Standard quiz with fixed difficulty
  - Adaptive Quiz: Dynamic difficulty adjustment based on performance
  - Preset Quiz: Pre-defined quizzes by educators

- **Question Management**
  - AI-powered question generation
  - Web scraping from educational websites
  - Manual question entry
  - Question bank with categorization
  - Hierarchical subject organization

- **User Roles**
  - Students: Take quizzes and track progress
  - Test Makers: Create and manage questions
  - Administrators: User management and oversight

- **Analytics**
  - Detailed performance tracking
  - Progress visualization
  - Score breakdown and analysis
  - Question difficulty statistics

## Technology Stack

- **Frontend**
  - React with Vite
  - Material-UI
  - Styled Components

- **Backend**
  - FastAPI (Python)
  - Supabase (Database & Authentication)
  - LLaMA AI Model (Question Generation)

- **Infrastructure**
  - Supabase for data storage
  - Together AI for LLaMA model hosting

## System Architecture

<details>
<summary>Click to expand</summary>

### High-Level Architecture

```mermaid
graph TD
    subgraph Frontend
        UI[User Interface]
        RC[React Components]
        API[API Service]
        Auth[Auth Service]
    end

    subgraph Backend
        FA[FastAPI Server]
        AI[AI Service]
        WS[Web Scraper]
        Auth2[Auth Service]
    end

    subgraph Database
        SB[Supabase]
        PG[PostgreSQL]
    end

    subgraph External
        LL[LLaMA Model]
    end

    UI --> RC
    RC --> API
    RC --> Auth
    API --> FA
    Auth --> Auth2
    FA --> AI
    FA --> WS
    AI --> LL
    FA --> SB
    SB --> PG
```
</details>

## Database
<details>
<summary>Click to expand</summary>

### Core Tables
- users: User information and roles
- subjects: Subject hierarchy
- questionnaire: Question bank
- question_stats: Question statistics
- user_quizzes: Quiz attempts and results
- quiz: Preset quiz definitions

### Database Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ USER_QUIZZES : takes
    SUBJECTS ||--o{ QUESTIONNAIRE : contains
    SUBJECTS ||--o{ QUIZ : belongs_to
    QUESTIONNAIRE ||--|| QUESTION_STATS : has
    QUIZ ||--o{ QUIZ_QUESTIONS : contains
    QUIZ_QUESTIONS }o--|| QUESTIONNAIRE : references
    
    USERS {
        uuid id PK
        text name
        text username
        text email
        text contact_number
        text role
        boolean approved
        timestamp created_at
    }

    SUBJECTS {
        uuid id PK
        varchar name
        uuid parent_id FK
        timestamp created_at
    }

    QUESTIONNAIRE {
        uuid question_id PK
        text question
        varchar question_type
        jsonb choices
        varchar correct_answer
        text explanation
        uuid subject_id FK
        timestamp created_at
        timestamp last_updated
    }

    QUESTION_STATS {
        uuid question_id PK,FK
        varchar difficulty
        integer times_attempted
        integer times_correct
        numeric correct_percentage
    }

    QUIZ {
        uuid quiz_id PK
        varchar quiz_name
        varchar difficulty
        integer total_questions
        uuid subject_id FK
        timestamp created_at
    }

    USER_QUIZZES {
        uuid attempt_id PK
        uuid user_id FK
        uuid quiz_id FK
        text quiz_type
        text difficulty
        integer total_questions
        integer correct_answers
        real percentage
        timestamp started_at
        timestamp completed_at
        interval duration
        text attempt_status
        uuid[] question_ids
        jsonb question_durations
        jsonb score_breakdown
        real marks_scored
        real total_marks
        jsonb correct_answers_map
        uuid subject_id FK
    }
```


### Key Features of the Schema

1. **Automatic Calculations**
   - Question difficulty adjustment based on performance
   - Automatic correct percentage calculation
   - Last updated timestamp maintenance

2. **Data Integrity**
   - Foreign key constraints with appropriate delete behaviors
   - Unique constraints on critical fields
   - Check constraints for enumerated values

3. **Hierarchical Structure**
   - Subject tree with self-referencing foreign key
   - Quiz-Question many-to-many relationship
   - User-Quiz attempt tracking

4. **Performance Optimization**
   - Indexes on frequently queried fields
   - JSONB for flexible data storage
   - Array types for efficient list storage

</details>

## Key Flow Diagrams
<details>
<summary>Click to expand</summary>

#### Authentication Flow
```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant BE as Backend
    participant SB as Supabase Auth
    participant DB as Database

    User->>FE: Enter Credentials
    FE->>BE: POST /auth/login
    BE->>SB: Sign In
    SB-->>BE: Return JWT
    BE->>DB: Fetch User Details
    DB-->>BE: User Data
    BE-->>FE: Auth Token + User Info
    FE->>FE: Store Token
    FE-->>User: Redirect to Dashboard
```

#### Quiz Taking Flow
```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database

    User->>FE: Start Quiz
    FE->>BE: GET /quiz/questions
    BE->>DB: Fetch Questions
    DB-->>BE: Questions Data
    BE-->>FE: Quiz Questions
    
    loop For Each Question
        User->>FE: Submit Answer
        FE->>FE: Store Answer
        FE->>FE: Update Timer
    end
    
    User->>FE: Complete Quiz
    FE->>BE: POST /quiz/submit
    BE->>DB: Store Results
    BE->>DB: Update Stats
    DB-->>BE: Confirm Save
    BE-->>FE: Quiz Results
    FE-->>User: Show Results
```

#### AI Question Generation Flow
```mermaid
sequenceDiagram
    actor TestMaker
    participant FE as Frontend
    participant BE as Backend
    participant AI as LLaMA Model
    participant DB as Database

    TestMaker->>FE: Configure Generation
    FE->>BE: POST /ai_generation/generate
    BE->>AI: Generate Questions
    AI-->>BE: Generated Questions
    BE-->>FE: Preview Questions
    
    TestMaker->>FE: Select Questions
    FE->>BE: POST /ai_generation/store
    BE->>DB: Store Questions
    BE->>DB: Create Stats
    DB-->>BE: Confirm Save
    BE-->>FE: Success
    FE-->>TestMaker: Show Confirmation
```

These sequence diagrams illustrate the key interaction flows in the application:

1. **Authentication Flow**
   - Shows the complete login process
   - Demonstrates token-based authentication
   - Illustrates role of Supabase Auth service

2. **Quiz Taking Flow**
   - Demonstrates the quiz lifecycle
   - Shows client-side answer handling
   - Illustrates result calculation and storage

3. **AI Question Generation Flow**
   - Shows the AI integration process
   - Demonstrates question review workflow
   - Illustrates bulk question storage

</details>

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request


## Acknowledgments

- Together AI for LLaMA model access
- Supabase for backend infrastructure
- Material-UI for component library


