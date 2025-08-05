import React, { useState, useEffect, useRef } from 'react';
import {
  Typography,
  Radio,
  RadioGroup,
  FormControlLabel,
  Button,
  CircularProgress,
  Container,
  Paper,
  Card,
  CardContent,
  Box,
  LinearProgress
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { authorizedFetch } from '../utils/api';
import styled from 'styled-components';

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
  border-radius: 12px;
`;

const ButtonContainer = styled.div`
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

const MainContainer = styled.div`
  padding: 20px;
  min-height: 100vh;
  background-color: #9E122C;
  font-family: "Lilita One", sans-serif;
`;

const AdaptiveQuiz = () => {
  const location = useLocation();
  const subject = location.state?.subject;
  const navigate = useNavigate();
  const [questionPool, setQuestionPool] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [questionTimers, setQuestionTimers] = useState({});
  const [startTime, setStartTime] = useState(Date.now());
  const [globalTimer, setGlobalTimer] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const timerRef = useRef(null);
  const questionStartTimeRef = useRef(Date.now());

  useEffect(() => {
    const fetchQuestions = async () => {
      if (!subject || !subject.id) {
        console.error('No subject provided or invalid subject:', subject);
        setError('Invalid subject selected');
        setLoading(false);
        return;
      }

      try {
        const response = await authorizedFetch(
          `http://127.0.0.1:8000/adaptive_quiz/question-pool?subject_id=${subject.id}&include_subcategories=true`
        );
        const data = await response.json();
    
        console.log("Fetched question pool:", data);
    
        if (!data || data.length === 0) {
          console.error('No questions available for subject:', subject);
          setError('No questions available for this subject');
          setLoading(false);
          return;
        }
    
        setQuestionPool(data);
    
        const initialQs = getInitialFive(data);
        console.log("Initial five questions selected:", initialQs);
    
        if (!initialQs || initialQs.length === 0) {
          console.error('Could not select initial questions from pool');
          setError('Could not prepare quiz questions');
          setLoading(false);
          return;
        }
    
        setSelectedQuestions(initialQs);
        setLoading(false);
        setStartTime(Date.now());
        startGlobalTimer();
        questionStartTimeRef.current = Date.now();
      } catch (err) {
        console.error('Error fetching questions:', err);
        setError('Failed to fetch questions');
        setLoading(false);
      }
    };

    fetchQuestions();

    return () => clearInterval(timerRef.current);
  }, [subject]);

  const startGlobalTimer = () => {
    timerRef.current = setInterval(() => {
      setGlobalTimer((prev) => prev + 1);
    }, 1000);
  };

  const getInitialFive = (pool) => {
    if (!pool || pool.length === 0) return [];
    
    const easy = pool.filter(q => q.question_stats.difficulty === 'Easy');
    const medium = pool.filter(q => q.question_stats.difficulty === 'Medium');
    const hard = pool.filter(q => q.question_stats.difficulty === 'Hard');
    
    // Get as many questions as available up to the desired count
    const selected = [
      ...easy.slice(0, 2),
      ...medium.slice(0, 2),
      ...hard.slice(0, 1)
    ];
    
    // If we don't have enough questions, fill with any available questions
    if (selected.length < 5) {
      const remainingQuestions = pool.filter(q => !selected.includes(q));
      selected.push(...remainingQuestions.slice(0, 5 - selected.length));
    }
    
    return selected.length > 0 ? shuffleArray(selected) : [];
  };

  const shuffleArray = (arr) => arr.sort(() => Math.random() - 0.5);

  const updateQuestionTime = (index) => {
    const now = Date.now();
    const timeSpent = Math.floor((now - questionStartTimeRef.current) / 1000);
    const currentQuestionId = selectedQuestions[index].question_id;
    setQuestionTimers(prev => ({
      ...prev,
      [currentQuestionId]: (prev[currentQuestionId] || 0) + timeSpent
    }));
    questionStartTimeRef.current = now;
  };

  const handleOptionChange = (e) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: e.target.value
    }));
  };

  const assessPerformance = (indices) => {
    let correct = 0;
    for (const i of indices) {
      const q = selectedQuestions[i];
      const userAnswer = answers[i];
      if (userAnswer && userAnswer === q.correct_answer) {
        correct++;
      }
    }
    if (correct <= 1) return 'Easy';
    if (correct <= 3) return 'Medium';
    return 'Hard';
  };

  const getNextQuestion = (difficulty) => {
    const usedIds = new Set(selectedQuestions.map(q => q.question_id));
    const available = questionPool.filter(
      q => q.question_stats.difficulty === difficulty && !usedIds.has(q.question_id)
    );
    return available.length > 0 ? available[Math.floor(Math.random() * available.length)] : null;
  };

  const handleNext = () => {
    updateQuestionTime(currentQuestionIndex);
  
    const isLast = currentQuestionIndex === selectedQuestions.length - 1;
  
    if (isLast && selectedQuestions.length < 10) {
      const start = Math.max(0, selectedQuestions.length - 5);
      const recentIndices = Array.from({ length: selectedQuestions.length - start }, (_, i) => i + start);
    
      const difficulty = assessPerformance(recentIndices);
      const nextQ = getNextQuestion(difficulty);
    
      if (nextQ) {
        console.log("Fetched new adaptive question:", nextQ); // ✅ log it
        setSelectedQuestions(prev => {
          const updated = [...prev, nextQ];
          setCurrentQuestionIndex(updated.length - 1); // ⬅️ update index *after* appending
          return updated;
        });
        return; // early return so index doesn't advance again below
      }
    }
    setCurrentQuestionIndex(prev => Math.min(prev + 1, selectedQuestions.length - 1));
  };
  

  const handleBack = () => {
    updateQuestionTime(currentQuestionIndex);
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const submitQuiz = async () => {
    updateQuestionTime(currentQuestionIndex);
    clearInterval(timerRef.current);
  
    const totalQuestions = selectedQuestions.length;
    let correctAnswers = 0;
    let marksScored = 0;
  
    const scoreBreakdown = {
      Easy: { correct: 0, attempted: 0 },
      Medium: { correct: 0, attempted: 0 },
      Hard: { correct: 0, attempted: 0 },
    };

    const correctAnswersMap = {};
    selectedQuestions.forEach((q, index) => {
      correctAnswersMap[q.question_id] = {
        correct: q.correct_answer,
        marked: answers[index] || null
      };
    });
  
    selectedQuestions.forEach((q, index) => {
      const difficulty = q.question_stats.difficulty;
      const isCorrect = answers[index] === q.correct_answer;
      const mark = difficulty === 'Easy' ? 1 : difficulty === 'Medium' ? 2 : 3;
  
      if (answers[index]) {
        scoreBreakdown[difficulty].attempted += 1;
      }
      if (isCorrect) {
        correctAnswers += 1;
        marksScored += mark;
        scoreBreakdown[difficulty].correct += 1;
      }
    });
  
    const totalMarks = 24;
    const percentage = (correctAnswers / totalQuestions) * 100;
  
    const payload = {
      quiz_type: 'adaptive',
      subject_id: subject.id,  // Changed back to subject_id
      difficulty: 'adaptive',
      total_questions: totalQuestions,
      correct_answers: correctAnswers,
      percentage,
      duration: globalTimer,
      completed_at: new Date().toISOString(),
      attempt_status: 'completed',
      question_ids: selectedQuestions.map(q => q.question_id),
      question_durations: questionTimers,
      score_breakdown: scoreBreakdown,
      marks_scored: marksScored,
      total_marks: totalMarks,
      correct_answers_map: correctAnswersMap 
    };
  
    console.log("Submitting payload:", payload);
  
    try {
      const response = await authorizedFetch(
        'http://127.0.0.1:8000/adaptive_quiz/submit',
        {
          method: 'POST',
          body: JSON.stringify(payload)
        }
      );
  
      if (response.ok) {
        const result = await response.json();
        console.log('Quiz submitted successfully:', result);
      
        const attemptId = result.attempt_id;
        navigate(`/quiz/result/${attemptId}`); 
      }
      else {
        console.error('Submission failed:', response.status);
        const errorData = await response.json();
        console.error('Error details:', errorData);
        setError('Failed to submit quiz. Please try again.');
      }
    } catch (err) {
      console.error('Error submitting quiz:', err);
      setError('Failed to submit quiz. Please try again.');
    }
  };
  

  if (loading) {
    return (
      <MainContainer>
        <Container>
          <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight="80vh">
            <CircularProgress size={60} sx={{ color: '#FCECDF' }} />
            <Typography variant="h6" sx={{ mt: 2, color: '#FCECDF' }}>
              Loading Quiz...
            </Typography>
          </Box>
        </Container>
      </MainContainer>
    );
  }

  if (error) {
    return (
      <MainContainer>
        <Container>
          <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight="80vh">
            <Typography variant="h6" sx={{ color: '#FCECDF', textAlign: 'center', mb: 2 }}>
              {error}
            </Typography>
            <ButtonContainer>
              <Button
                variant="contained"
                onClick={() => setError('')} // Clear error and retry
                sx={{
                  backgroundColor: '#FBCB77',
                  color: '#9E122C',
                  '&:hover': { backgroundColor: '#F99D90' },
                  mr: 2
                }}
              >
                Try Again
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate('/quiz-type')}
                sx={{
                  backgroundColor: '#FBCB77',
                  color: '#9E122C',
                  '&:hover': { backgroundColor: '#F99D90' }
                }}
              >
                Back to Quiz Selection
              </Button>
            </ButtonContainer>
          </Box>
        </Container>
      </MainContainer>
    );
  }

  if (!selectedQuestions.length || !selectedQuestions[currentQuestionIndex]) {
    return (
      <MainContainer>
        <Container>
          <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight="80vh">
            <Typography variant="h6" sx={{ color: '#FCECDF', textAlign: 'center', mb: 2 }}>
              No questions available for this quiz.
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/quiz-type')}
              sx={{
                backgroundColor: '#FBCB77',
                color: '#9E122C',
                '&:hover': { backgroundColor: '#F99D90' }
              }}
            >
              Back to Quiz Selection
            </Button>
          </Box>
        </Container>
      </MainContainer>
    );
  }

  const currentQuestion = selectedQuestions[currentQuestionIndex];
  const selectedAnswer = answers[currentQuestionIndex] || '';
  const progress = ((currentQuestionIndex + 1) / 10) * 100;

  return (
    <MainContainer>
      <Container>
        <QuizContainer>
          <QuizHeader>
            <Typography variant="h5" sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
              Adaptive Quiz
            </Typography>
            <Typography variant="h6" sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
              Time: {Math.floor(globalTimer / 60)}m {globalTimer % 60}s
            </Typography>
          </QuizHeader>

          <QuizInfo>
            <Typography variant="body1" sx={{ color: '#9E122C' }}>
              <strong>Subject:</strong> {subject?.name || 'Unknown Subject'}
            </Typography>
            <Typography variant="body1" sx={{ color: '#9E122C' }}>
              <strong>Progress:</strong> Question {currentQuestionIndex + 1} of 10
            </Typography>
          </QuizInfo>

          <ProgressBar variant="determinate" value={progress} />

          <QuestionCard>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
                {currentQuestion.question}
              </Typography>

              <RadioGroup value={selectedAnswer} onChange={handleOptionChange}>
                {(currentQuestion.choices || []).map((choice, index) => (
                  <FormControlLabel
                    key={index}
                    value={choice}
                    control={<Radio sx={{ color: '#8B4513' }} />}
                    label={choice}
                    sx={{ 
                      mb: 1, 
                      p: 1, 
                      borderRadius: 1,
                      '&:hover': { backgroundColor: 'rgba(251, 203, 119, 0.1)' }
                    }}
                  />
                ))}
              </RadioGroup>
            </CardContent>
          </QuestionCard>

          <ButtonContainer>
            <NavigationButton
              variant="outlined"
              onClick={handleBack}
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
              onClick={() => {
                if (currentQuestionIndex === 9) {
                  submitQuiz();
                } else {
                  handleNext();
                }
              }}
              disabled={!selectedAnswer}
              sx={{
                backgroundColor: '#FBCB77',
                color: '#9E122C',
                '&:hover': {
                  backgroundColor: '#F99D90'
                }
              }}
            >
              {currentQuestionIndex === 9 ? 'Finish' : 'Next'}
            </NavigationButton>
          </ButtonContainer>
        </QuizContainer>
      </Container>
    </MainContainer>
  );
};

export default AdaptiveQuiz;
