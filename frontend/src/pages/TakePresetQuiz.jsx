import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { authorizedFetch } from '../utils/api';
import {
  Box,
  Typography,
  Radio,
  RadioGroup,
  FormControlLabel,
  Paper,
  CircularProgress,
  LinearProgress,
  Alert,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button
} from '@mui/material';

const Container = styled.div`
  padding: 20px;
  min-height: 100vh;
  background-color: #9E122C;
  font-family: "Lilita One", sans-serif;
`;

const QuizContainer = styled(Paper)`
  background-color: #FCECDF;
  border-radius: 12px;
  padding: 24px;
  margin: 20px auto;
  max-width: 800px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
`;

const QuizHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #8B4513;
`;

const QuizInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
  padding: 12px;
  background-color: #FFF5E6;
  border-radius: 8px;
  border: 1px solid #8B4513;
`;

const ProgressBar = styled(LinearProgress)`
  height: 10px;
  border-radius: 5px;
  margin: 16px 0;
  background-color: #F99D90;
  
  .MuiLinearProgress-bar {
    background-color: #FBCB77;
  }
`;

const QuestionCard = styled(Card)`
  margin: 24px 0;
  background-color: #FFF5E6 !important;
  border: 2px solid #8B4513;
  box-shadow: 0 4px 8px rgba(139, 69, 19, 0.2);
`;

const OptionCard = styled(FormControlLabel)`
  width: 100%;
  margin: 8px 0 !important;
  padding: 12px;
  border: 2px solid #8B4513;
  border-radius: 8px;
  background-color: ${props => props.checked ? '#FBCB77' : '#FFFFFF'};
  transition: all 0.3s ease;

  &:hover {
    background-color: ${props => props.checked ? '#FBCB77' : '#F99D90'};
    transform: translateX(5px);
  }

  .MuiFormControlLabel-label {
    font-family: "Lilita One", sans-serif;
    color: #9E122C;
  }
`;

const ButtonContainer = styled(Box)`
  display: flex;
  justify-content: space-between;
  margin-top: 24px;
  gap: 16px;
`;

const NavigationButton = styled(Button)`
  min-width: 120px;
  padding: 12px 24px;
  font-family: "Lilita One", sans-serif;
`;

const TakePresetQuiz = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [answers, setAnswers] = useState({});
  const [timeSpent, setTimeSpent] = useState({});
  const [totalTime, setTotalTime] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        console.log('Fetching quiz with ID:', quizId);
        const response = await authorizedFetch(
          `http://127.0.0.1:8000/preset_quiz/${quizId}`
        );
        
        if (!response.ok) {
          const errorData = await response.json();
          console.error('Server error:', errorData);
          throw new Error(errorData.detail || 'Failed to fetch quiz');
        }
        
        const data = await response.json();
        console.log('Received quiz data:', data);
        
        if (!data.quiz || !data.questions) {
          console.error('Invalid quiz data structure:', data);
          throw new Error('Invalid quiz data received');
        }

        if (!data.questions.length) {
          throw new Error('No questions found in this quiz');
        }

        // Process questions to ensure all required fields are present
        const processedQuestions = data.questions.map(q => {
          if (!q.question_id || !q.question || !q.choices || !q.correct_answer) {
            console.error('Invalid question data:', q);
            throw new Error('Invalid question data received');
          }
          return {
            ...q,
            choices: Array.isArray(q.choices) ? q.choices : JSON.parse(q.choices || '[]'),
            question_stats: q.question_stats || { difficulty: data.quiz.difficulty }
          };
        });

        setQuiz(data.quiz);
        setQuestions(processedQuestions);
        setStartTime(Date.now());
        
        // Start timer
        const timer = setInterval(() => {
          setTotalTime(prev => prev + 1);
        }, 1000);
        
        return () => clearInterval(timer);
      } catch (err) {
        console.error('Error in fetchQuiz:', err);
        setError(err.message || 'Failed to load quiz');
      } finally {
        setLoading(false);
      }
    };

    if (quizId) {
      fetchQuiz();
    } else {
      setError('No quiz ID provided');
      setLoading(false);
    }
  }, [quizId]);

  const updateQuestionTime = () => {
    if (startTime && questions[currentQuestionIndex]) {
      const endTime = Date.now();
      const timeOnQuestion = Math.floor((endTime - startTime) / 1000);
      const questionId = questions[currentQuestionIndex].question_id;
      setTimeSpent(prev => ({
        ...prev,
        [questionId]: (prev[questionId] || 0) + timeOnQuestion
      }));
    }
  };

  const handleAnswerSelect = (answer) => {
    setSelectedAnswer(answer);
    setAnswers(prev => ({
      ...prev,
      [questions[currentQuestionIndex].question_id]: answer
    }));
  };

  const handleNext = () => {
    updateQuestionTime();
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(answers[questions[currentQuestionIndex + 1]?.question_id] || '');
      setStartTime(Date.now());
    } else {
      setOpenConfirmDialog(true);
    }
  };

  const handlePrevious = () => {
    updateQuestionTime();
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setSelectedAnswer(answers[questions[currentQuestionIndex - 1].question_id] || '');
      setStartTime(Date.now());
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    updateQuestionTime(); // Update time for the final question
    setIsSubmitting(true);
    
    try {
      let correctAnswers = 0;
      let marksScored = 0;
      
      const scoreBreakdown = {
        easy: { correct: 0, attempted: 0 },
        medium: { correct: 0, attempted: 0 },
        hard: { correct: 0, attempted: 0 }
      };

      const correctAnswersMap = {};
      
      questions.forEach((question) => {
        const userAnswer = answers[question.question_id];
        correctAnswersMap[question.question_id] = {
          correct: question.correct_answer,
          marked: userAnswer || null
        };

        if (userAnswer) {
          const difficulty = question.question_stats.difficulty.toLowerCase();
          scoreBreakdown[difficulty].attempted++;
          
          if (userAnswer === question.correct_answer) {
            correctAnswers++;
            scoreBreakdown[difficulty].correct++;
            marksScored++;
          }
        }
      });

      const totalMarks = questions.length;
      const percentage = (correctAnswers / questions.length) * 100;

      const submitData = {
        quiz_type: 'preset',
        quiz_id: quizId,
        subject_id: quiz.subject_id,  // Use subject_id instead of subject
        difficulty: quiz.difficulty.toLowerCase(),
        total_questions: questions.length,
        correct_answers: correctAnswers,
        percentage,
        duration: totalTime,
        completed_at: new Date().toISOString(),
        attempt_status: 'completed',
        question_ids: questions.map(q => q.question_id),
        question_durations: timeSpent,
        score_breakdown: scoreBreakdown,
        marks_scored: marksScored,
        total_marks: totalMarks,
        correct_answers_map: correctAnswersMap
      };

      const response = await authorizedFetch(
        `http://127.0.0.1:8000/preset_quiz/submit/${quizId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(submitData)
        }
      );

      if (!response.ok) {
        throw new Error('Failed to submit quiz');
      }

      const result = await response.json();
      navigate(`/quiz/result/${result.attempt_id}`);
      
    } catch (err) {
      console.error('Error submitting quiz:', err);
      setError('Failed to submit quiz. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (loading) {
    return (
      <Container>
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight="80vh">
          <CircularProgress size={60} sx={{ color: '#FCECDF' }} />
          <Typography variant="h6" sx={{ mt: 2, color: '#FCECDF' }}>
            Loading Quiz...
          </Typography>
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <Alert severity="error" sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
          {error}
        </Alert>
        <Box textAlign="center" mt={3}>
          <Button 
            variant="contained" 
            onClick={() => navigate('/preset-quiz')} 
            sx={{ 
              fontFamily: '"Lilita One", sans-serif',
              backgroundColor: '#FBCB77',
              color: '#9E122C',
              '&:hover': {
                backgroundColor: '#F99D90'
              }
            }}
          >
            Back to Quiz List
          </Button>
        </Box>
      </Container>
    );
  }

  if (!quiz || !questions.length || !questions[currentQuestionIndex]) {
    return (
      <Container>
        <Alert severity="error" sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
          Quiz data is not properly loaded. Please try again.
        </Alert>
        <Box textAlign="center" mt={3}>
          <Button 
            variant="contained" 
            onClick={() => navigate('/preset-quiz')} 
            sx={{ 
              fontFamily: '"Lilita One", sans-serif',
              backgroundColor: '#FBCB77',
              color: '#9E122C',
              '&:hover': {
                backgroundColor: '#F99D90'
              }
            }}
          >
            Back to Quiz List
          </Button>
        </Box>
      </Container>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <Container>
      <QuizContainer elevation={3}>
        <QuizHeader>
          <Typography variant="h5" sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
            {quiz.quiz_name}
          </Typography>
          <Typography variant="h6" sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
            Time: {formatTime(totalTime)}
          </Typography>
        </QuizHeader>

        <QuizInfo>
          <Typography variant="body1" sx={{ color: '#9E122C' }}>
            <strong>Subject:</strong> {quiz.subject}
          </Typography>
          <Typography variant="body1" sx={{ color: '#9E122C' }}>
            <strong>Difficulty:</strong> {quiz.difficulty}
          </Typography>
          <Typography variant="body1" sx={{ color: '#9E122C' }}>
            <strong>Question {currentQuestionIndex + 1} of {questions.length}</strong>
          </Typography>
        </QuizInfo>

        <ProgressBar variant="determinate" value={progress} />

        <QuestionCard>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
              {currentQuestion.question}
            </Typography>

            <RadioGroup 
              value={selectedAnswer}
              onChange={(e) => handleAnswerSelect(e.target.value)}
            >
              {currentQuestion.choices.map((choice, index) => (
                <OptionCard
                  key={index}
                  value={choice}
                  control={<Radio sx={{ color: '#8B4513' }} />}
                  label={choice}
                  checked={selectedAnswer === choice}
                />
              ))}
            </RadioGroup>
          </CardContent>
        </QuestionCard>

        <ButtonContainer>
          <NavigationButton
            variant="outlined"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            sx={{
              borderColor: '#8B4513',
              color: '#9E122C',
              '&:hover': {
                borderColor: '#9E122C',
                backgroundColor: '#F99D90'
              }
            }}
          >
            Previous
          </NavigationButton>

          <NavigationButton
            variant="contained"
            onClick={handleNext}
            disabled={!selectedAnswer}
            sx={{
              backgroundColor: '#FBCB77',
              color: '#9E122C',
              '&:hover': {
                backgroundColor: '#F99D90'
              }
            }}
          >
            {currentQuestionIndex === questions.length - 1 ? 'Finish' : 'Next'}
          </NavigationButton>
        </ButtonContainer>
      </QuizContainer>

      <Dialog
        open={openConfirmDialog}
        onClose={() => setOpenConfirmDialog(false)}
      >
        <DialogTitle sx={{ fontFamily: '"Lilita One", sans-serif' }}>Submit Quiz?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to submit your quiz? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConfirmDialog(false)} sx={{ fontFamily: '"Lilita One", sans-serif' }}>
            Review Answers
          </Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            disabled={isSubmitting}
            sx={{ 
              backgroundColor: '#FBCB77',
              color: '#9E122C',
              fontFamily: '"Lilita One", sans-serif',
              '&:hover': {
                backgroundColor: '#F99D90'
              }
            }}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default TakePresetQuiz;