import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/home";
import Dashboard from "./pages/Dashboard";
import TakeQuiz from "./pages/NormalQuiz";
import QuizType from "./pages/QuizType";
import AdaptiveQuiz from "./pages/AdaptiveQuiz";
import QuizResult from './pages/QuizResult';
import UserResults from './pages/UserResults';
import PresetQuiz from "./pages/PresetQuiz";
import TakePresetQuiz from "./pages/TakePresetQuiz";
import UserProfile from "./pages/UserProfile";
import { PrepareQuiz } from "./pages/PrepareQuiz";
import QuestionBank from "./pages/QuestionBank";
import ManualQuestionEntry from "./pages/ManualQuestionEntry";
import WebScraper from "./pages/WebScraper";
import AIQuestionGenerator from "./pages/AIQuestionGenerator";
import QuestionTree from "./pages/QuestionTree";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ManageUsers from "./pages/ManageUsers";
import UserDetails from "./pages/UserDetails";
import EditQuiz from './pages/EditQuiz';

const App = () => {
  return (
    <>
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path='/home' element={<Home/>}/>
        <Route path='/' element={<Home/>}/>
        <Route path="/take-quiz" element={<QuizType />} />
        <Route path="/normal-quiz" element={<TakeQuiz />} />
        <Route path="/preset-quiz" element={<PresetQuiz />} />
        <Route path="/take-quiz/:quizId" element={<TakePresetQuiz />} />
        <Route path="/adaptive-quiz" element={<AdaptiveQuiz />} />
        <Route path="/quiz/result/:attemptId" element={<QuizResult />} />
        <Route path="/prepare-quiz" element={<PrepareQuiz />} />
        <Route path="/results" element={<UserResults />} />
        <Route path="/profile" element={<UserProfile />} />
        <Route path="/question-bank" element={<QuestionBank />} />
        <Route path="/question-bank/manual" element={<ManualQuestionEntry />} />
        <Route path="/question-bank/web" element={<WebScraper />} />
        <Route path="/question-bank/ai" element={<AIQuestionGenerator />} />
        <Route path="/question-tree" element={<QuestionTree />} />
        <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
        <Route path="/auth/callback" element={<ResetPasswordPage />} />
        <Route path="/manage-users" element={<ManageUsers />} />
        <Route path="/manage_users/user/:userId" element={<UserDetails />} />
        <Route path="/edit-quiz/:quizId" element={<EditQuiz />} />
      </Routes>
    </Router>
    </>
  );
};

export default App;
