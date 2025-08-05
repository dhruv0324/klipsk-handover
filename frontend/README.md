# KLIPSK Frontend

This directory contains the frontend implementation for KLIPSK, built with React and Material-UI.

## Directory Structure

```
frontend/
├── src/
│   ├── pages/         # Page components
│   ├── utils/         # Utility functions
│   ├── assets/        # Static assets
│   ├── App.jsx        # Main application component
│   └── main.jsx      # Application entry point
```

## Pages

### Authentication Pages

#### Login (`pages/Login.jsx`)
- User authentication page
- Features:
  - Email/password login
  - Forgot password functionality
  - Navigation to signup
- API Calls:
  - POST `/auth/login`: User authentication
  - Supabase auth for password reset

#### Signup (`pages/Signup.jsx`)
- User registration page
- Features:
  - Registration for students and test makers
  - Form validation
  - Role selection
- API Calls:
  - POST `/auth/signup`: User registration

#### Reset Password (`pages/ResetPasswordPage.jsx`)
- Password reset functionality
- Features:
  - New password input
  - Password confirmation
  - Validation
- API Calls:
  - Supabase auth for password update

### Quiz Pages

#### Normal Quiz (`pages/NormalQuiz.jsx`)
- Standard quiz taking interface
- Features:
  - Question navigation
  - Timer
  - Score calculation
- API Calls:
  - GET `/normal_quiz/questions`: Fetch quiz questions
  - POST `/normal_quiz/submit`: Submit quiz answers

#### Adaptive Quiz (`pages/AdaptiveQuiz.jsx`)
- Adaptive difficulty quiz interface
- Features:
  - Dynamic difficulty adjustment
  - Progress tracking
  - Performance analytics
- API Calls:
  - GET `/adaptive_quiz/question-pool`: Fetch adaptive questions
  - POST `/adaptive_quiz/submit`: Submit quiz answers

#### Preset Quiz (`pages/PresetQuiz.jsx` & `pages/TakePresetQuiz.jsx`)
- Pre-defined quiz management and taking
- Features:
  - Quiz listing
  - Quiz attempt interface
  - Score tracking
- API Calls:
  - GET `/preset_quiz/{quiz_id}`: Fetch specific quiz
  - POST `/preset_quiz/submit/{quiz_id}`: Submit quiz attempt

### Question Management Pages

#### AI Question Generator (`pages/AIQuestionGenerator.jsx`)
- AI-powered question generation interface
- Features:
  - Subject selection
  - Question customization
  - Bulk generation
- API Calls:
  - GET `/ai_generation/subjects`: Get subject tree
  - POST `/ai_generation/generate`: Generate questions
  - POST `/ai_generation/store`: Save questions
  - POST `/ai_generation/subjects`: Create new subject

#### Question Bank (`pages/QuestionBank.jsx`)
- Question repository management
- Features:
  - Question listing
  - Filtering
  - Bulk operations
- API Calls:
  - Multiple endpoints from questionnaire routes

#### Manual Question Entry (`pages/ManualQuestionEntry.jsx`)
- Manual question creation interface
- Features:
  - Question form
  - Answer options
  - Validation
- API Calls:
  - POST `/questionnaire/add`: Add new question

#### Web Scraper (`pages/WebScraper.jsx`)
- Web scraping interface for questions
- Features:
  - URL input
  - Question extraction
  - Preview and edit
- API Calls:
  - POST `/scraper/scrape`: Scrape questions
  - POST `/questionnaire/bulk-add`: Save scraped questions

#### Question Tree (`pages/QuestionTree.jsx`)
- Hierarchical question management
- Features:
  - Tree visualization
  - Question editing
  - Category management
- API Calls:
  - GET `/question_tree/subjects/tree`: Get subject hierarchy
  - GET `/question_tree/`: Get questions
  - PUT `/question_tree/{question_id}`: Update question
  - DELETE `/question_tree/{question_id}`: Delete question

### Results Pages

#### Quiz Result (`pages/QuizResult.jsx`)
- Individual quiz result display
- Features:
  - Score breakdown
  - Answer review
  - Performance analytics
- API Calls:
  - GET `/results/{attempt_id}`: Get quiz result details

#### User Results (`pages/UserResults.jsx`)
- User's quiz history and performance
- Features:
  - Result history
  - Performance trends
  - Filtering
- API Calls:
  - GET `/results/user`: Get user's quiz history

### User Management Pages

#### Dashboard (`pages/Dashboard.jsx`)
- User dashboard
- Features:
  - Quick actions
  - Recent activity
  - Performance overview
- API Calls:
  - GET `/auth/user`: Get user details
  - Various results endpoints

#### User Profile (`pages/UserProfile.jsx`)
- User profile management
- Features:
  - Profile information
  - Settings
  - Preferences
- API Calls:
  - GET `/auth/user`: Get user details

#### Manage Users (`pages/ManageUsers.jsx` & `pages/UserDetails.jsx`)
- Admin user management interface
- Features:
  - User listing
  - Role management
  - Approval workflow
- API Calls:
  - Various manage_users endpoints

## Utilities

### API Utility (`utils/api.js`)
- Centralized API communication
- Features:
  - Authentication header management
  - Token handling
  - Error handling
- Used by all components for API calls

## Styling

The application uses a combination of:
- Material-UI components
- Styled-components for custom styling
- Consistent color scheme:
  - Primary: #9E122C
  - Secondary: #FBCB77
  - Background: #FCECDF
  - Accent: #8B4513

## Environment Variables

The frontend requires:
- `VITE_API_URL`: Backend API URL
- `VITE_SUPABASE_URL`: Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Supabase anonymous key
