import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Typography, 
  Radio, 
  RadioGroup, 
  FormControlLabel, 
  FormControl, 
  Button, 
  Paper, 
  LinearProgress, 
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Card,
  CardContent,
  CircularProgress,
  Snackbar,
  Alert,
  Select,
  MenuItem,
  InputLabel,
  Container,
  Box
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { authorizedFetch } from '../utils/api';
import styled from 'styled-components';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

const MainContainer = styled.div`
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

const ConfigContainer = styled(Container)`
  padding: 20px;
  background-color: #9E122C;
  min-height: 100vh;
`;

const ConfigPaper = styled(Paper)`
  background-color: #FCECDF !important;
  border-radius: 12px;
  padding: 32px;
  margin: 20px auto;
  max-width: 600px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
  border: 2px solid #8B4513;
`;

// Add new styled components for subject tree
const SubjectTreePanel = styled(Paper)`
  background: #FFF5E6;
  border-radius: 10px;
  border: 2px solid #FBCB77;
  padding: 14px 10px;
  font-family: "Lilita One", sans-serif;
  margin-bottom: 16px;
  min-width: 260px;
`;

const SubjectTreeNode = styled(Box)`
  padding: 6px 10px;
  margin: 2px 0;
  border-radius: 6px;
  cursor: pointer;
  background: ${({ selected }) => (selected ? '#FBCB77' : 'transparent')};
  color: '#9E122C';
  font-weight: ${({ selected }) => (selected ? 'bold' : 'normal')};
  display: flex;
  align-items: center;
  &:hover {
    background: #FBCB77;
  }
`;

const difficulties = ['Easy', 'Medium', 'Hard'];
const questionCounts = [10, 15];

const NormalQuiz = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [answers, setAnswers] = useState({});
  const [timeSpent, setTimeSpent] = useState({});
  const [startTime, setStartTime] = useState(null);
  const [totalTime, setTotalTime] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openExitDialog, setOpenExitDialog] = useState(false);
  const [warningCount, setWarningCount] = useState(0);
  const [openWarning, setOpenWarning] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Quiz configuration state
  const [selectedSubject, setSelectedSubject] = useState(null); // Changed to null and will store {id, name}
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [selectedQuestionCount, setSelectedQuestionCount] = useState(10);
  const [showConfig, setShowConfig] = useState(true);
  
  // Add subject tree state
  const [subjectTree, setSubjectTree] = useState([]);
  const [expandedNodes, setExpandedNodes] = useState({});
  
  const intervalRef = useRef(null);
  const cleanupRef = useRef(() => {});
  const isSubmittingRef = useRef(false);

  // Add useEffect to fetch subject tree
  useEffect(() => {
    const fetchSubjectTree = async () => {
      try {
        const response = await authorizedFetch('http://127.0.0.1:8000/ai_generation/subjects');
        const data = await response.json();
        setSubjectTree(data);
      } catch (err) {
        console.error('Error fetching subject tree:', err);
        setError('Failed to load subjects. Please try again.');
      }
    };
    fetchSubjectTree();
  }, []);

  const handleExpandToggle = (nodeId) => {
    setExpandedNodes(prev => ({
      ...prev,
      [nodeId]: !prev[nodeId]
    }));
  };

  // Add subject tree rendering function
  const renderSubjectTree = (nodes) => (
    <Box>
      {nodes.map(node => (
        <Box key={node.id}>
          <SubjectTreeNode
            selected={selectedSubject?.id === node.id}
            onClick={() => setSelectedSubject({ id: node.id, name: node.name })}
          >
            {node.children && node.children.length > 0 ? (
              <span
                onClick={e => { e.stopPropagation(); handleExpandToggle(node.id); }}
                style={{ display: 'flex', alignItems: 'center' }}
              >
                {expandedNodes[node.id] ? <ArrowDropDownIcon fontSize="small" /> : <ArrowRightIcon fontSize="small" />}
              </span>
            ) : <span style={{ width: 24, display: 'inline-block' }} />}
            <span style={{ marginLeft: 4 }}>{node.name}</span>
          </SubjectTreeNode>
          {node.children && node.children.length > 0 && expandedNodes[node.id] && (
            <Box sx={{ pl: 3 }}>
              {renderSubjectTree(node.children)}
            </Box>
          )}
        </Box>
      ))}
    </Box>
  );

  const handleSubmitQuiz = useCallback(async () => {
    // Prevent multiple submissions
    if (isSubmittingRef.current) {
      return;
    }
    
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    
    try {
      if (startTime) {
        const endTime = Date.now();
        const timeOnQuestion = Math.floor((endTime - startTime) / 1000);
        setTimeSpent(prev => ({
          ...prev,
          [questions[currentQuestionIndex].question_id]: timeOnQuestion
        }));
      }

      let correctAnswers = 0;
      let marksScored = 0;
      
      // Initialize score breakdown to match the schema exactly
      const scoreBreakdown = {
        Easy: { 
          correct: 0, 
          attempted: 0 
        },
        Medium: { 
          correct: 0, 
          attempted: 0 
        },
        Hard: { 
          correct: 0, 
          attempted: 0 
        }
      };

      const correctAnswersMap = {};
      questions.forEach((question) => {
        const userAnswer = answers[question.question_id];
        correctAnswersMap[question.question_id] = {
          correct: question.correct_answer,
          marked: userAnswer || null
        };

        if (userAnswer) {
          const difficulty = question.question_stats.difficulty;
          scoreBreakdown[difficulty].attempted = scoreBreakdown[difficulty].attempted + 1;
          
          if (userAnswer === question.correct_answer) {
            correctAnswers++;
            scoreBreakdown[difficulty].correct = scoreBreakdown[difficulty].correct + 1;
            marksScored += 1;
          }
        }
      });

      const totalMarks = questions.length;
      // Keep original difficulty case
      const quizDifficulty = selectedDifficulty.toLowerCase();

      const quizData = {
        quiz_type: 'normal',
        subject_id: selectedSubject.id,  // Changed from subject to subject_id
        difficulty: quizDifficulty,
        total_questions: questions.length,
        correct_answers: correctAnswers,
        percentage: (correctAnswers / questions.length) * 100,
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
        'http://127.0.0.1:8000/normal_quiz/submit',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(quizData)
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to submit quiz');
      }

      const result = await response.json();
      navigate(`/quiz/result/${result.attempt_id}`);
    } catch (error) {
      console.error('Error submitting quiz:', error);
      setError(error.message || 'Failed to submit quiz. Please try again.');
    } finally {
      setIsSubmitting(false);
      isSubmittingRef.current = false;
    }
  }, [
    answers,
    currentQuestionIndex,
    navigate,
    questions,
    selectedDifficulty,
    selectedSubject,
    startTime,
    timeSpent,
    totalTime
  ]);

  useEffect(() => {
    cleanupRef.current = () => {
      clearInterval(intervalRef.current);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
    };
  });

  useEffect(() => {
    return () => cleanupRef.current();
  }, []);

  const handleStartQuiz = async () => {
    if (!selectedSubject || !selectedDifficulty) {
      setError('Please select both subject and difficulty');
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setError('Please log in to take the quiz');
      navigate('/login');
      return;
    }

    setLoading(true);
    setError(null);
    setShowConfig(false);

    try {
      const response = await authorizedFetch(
        `http://127.0.0.1:8000/normal_quiz/questions?subject_id=${selectedSubject.id}&difficulty=${selectedDifficulty}&count=${selectedQuestionCount}`
        );
      if (!response.ok) {
        if (response.status === 401) {
          setError('Session expired. Please log in again.');
          navigate('/login');
          return;
        }
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to fetch questions');
      }

      const data = await response.json();
      console.log("Fetched questions:", data);
      if (!data || data.length === 0) {
        throw new Error('No questions found for the selected criteria');
      }

      setQuestions(data);
      setStartTime(Date.now());
      
      // Start timer
      intervalRef.current = setInterval(() => {
        setTotalTime(prev => prev + 1);
      }, 1000);
      
      // Set up window focus/blur event listeners
      window.addEventListener('blur', handleWindowBlur);
      window.addEventListener('focus', handleWindowFocus);
    } catch (err) {
      console.error('Error fetching questions:', err);
      setError(err.message || 'Failed to load questions. Please try again.');
      setShowConfig(true);
    } finally {
      setLoading(false);
    }
  };

  const handleWindowBlur = useCallback(() => {
    if (!isSubmittingRef.current) {
      setWarningCount(prev => prev + 1);
      setOpenWarning(true);
    }
  }, []);

  const handleWindowFocus = useCallback(() => {
    // No need to set windowFocused state since we're not using it
  }, []);

  // Single effect for setup and cleanup
  useEffect(() => {
    // Set up event listeners
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    // Return cleanup function
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      isSubmittingRef.current = false;
    };
  }, [handleWindowBlur, handleWindowFocus]);

  // Warning count effect with memoized submit
  useEffect(() => {
    let mounted = true;

    if (warningCount >= 3 && !isSubmittingRef.current && questions.length > 0 && mounted) {  // Changed from 2 to 3
      // Debounce the submit call to prevent multiple triggers
      const timeoutId = setTimeout(() => {
        if (mounted && !isSubmittingRef.current) {
          handleSubmitQuiz();
        }
      }, 1000);  // Changed from 100ms to 1000ms

      return () => {
        mounted = false;
        clearTimeout(timeoutId);
      };
    }
  }, [warningCount, questions.length, handleSubmitQuiz]);

  const handleAnswerChange = (event) => {
    const answer = event.target.value;
    setSelectedAnswer(answer);
    
    // Calculate time spent on this question
    const endTime = Date.now();
    const timeOnQuestion = Math.floor((endTime - startTime) / 1000); // in seconds
    
    // Update answers and time spent
    setAnswers(prev => ({
      ...prev,
      [questions[currentQuestionIndex].question_id]: answer
    }));
    
    setTimeSpent(prev => ({
      ...prev,
      [questions[currentQuestionIndex].question_id]: timeOnQuestion
    }));
    // console.log("Questions:", questions);
    console.log("Question ID:", questions[currentQuestionIndex].question_id);
    console.log("answer:", answers);
  };

  const handleNextQuestion = () => {
    // Reset start time for next question
    setStartTime(Date.now());
    setSelectedAnswer('');
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setSelectedAnswer(answers[questions[currentQuestionIndex - 1].question_id] || '');
      setStartTime(Date.now());
    }
  };

  const handleExitQuiz = () => {
    setOpenExitDialog(true);
  };

  const handleCloseExitDialog = () => {
    setOpenExitDialog(false);
  };

  const handleConfirmExit = () => {
    handleSubmitQuiz();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (showConfig) {
    return (
      <ConfigContainer maxWidth="sm">
        <ConfigPaper elevation={3}>
          <Typography variant="h4" gutterBottom align="center" sx={{ 
            color: '#9E122C', 
            fontFamily: '"Lilita One", sans-serif',
            mb: 4
          }}>
            Configure Your Quiz
          </Typography>
          
          {/* Replace subject dropdown with subject tree */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, color: '#9E122C' }}>
              Select Subject
            </Typography>
            <SubjectTreePanel elevation={0}>
              {subjectTree.length === 0 ? (
                <Typography variant="body2" sx={{ color: '#9E122C', opacity: 0.7 }}>
                  No subjects available.
                </Typography>
              ) : (
                renderSubjectTree(subjectTree)
              )}
            </SubjectTreePanel>
            {selectedSubject && (
              <Typography variant="body2" sx={{ color: '#8B4513', mb: 1 }}>
                Selected: {selectedSubject.name}
              </Typography>
            )}
          </Box>

          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel sx={{ color: '#9E122C' }}>Difficulty</InputLabel>
            <Select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              label="Difficulty"
              sx={{
                backgroundColor: '#FFF5E6',
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#8B4513'
                }
              }}
            >
              {difficulties.map((level) => (
                <MenuItem key={level} value={level}>{level}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel sx={{ color: '#9E122C' }}>Number of Questions</InputLabel>
            <Select
              value={selectedQuestionCount}
              onChange={(e) => setSelectedQuestionCount(e.target.value)}
              label="Number of Questions"
              sx={{
                backgroundColor: '#FFF5E6',
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#8B4513'
                }
              }}
            >
              {questionCounts.map((count) => (
                <MenuItem key={count} value={count}>
                  {count} Questions
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <NavigationButton
            variant="contained"
            fullWidth
            onClick={handleStartQuiz}
            disabled={!selectedSubject || !selectedDifficulty || loading}
            sx={{
              backgroundColor: '#FBCB77',
              color: '#9E122C',
              '&:hover': {
                backgroundColor: '#F99D90'
              },
              '&.Mui-disabled': {
                backgroundColor: '#F5E6D8',
                color: '#9E122C50'
              }
            }}
          >
            {loading ? 'Loading...' : 'Start Quiz'}
          </NavigationButton>
        </ConfigPaper>
      </ConfigContainer>
    );
  }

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
          <Alert severity="error" sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
            {error}
          </Alert>
          <Box textAlign="center" mt={3}>
            <NavigationButton 
              variant="contained"
              onClick={() => setShowConfig(true)}
              sx={{
                backgroundColor: '#FBCB77',
                color: '#9E122C',
                '&:hover': {
                  backgroundColor: '#F99D90'
                }
              }}
            >
              Back to Configuration
            </NavigationButton>
          </Box>
        </Container>
      </MainContainer>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <MainContainer>
      <Container>
        <QuizContainer>
          <QuizHeader>
            <Typography variant="h5" sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
              Normal Quiz
            </Typography>
            <Typography variant="h6" sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
              Time: {formatTime(totalTime)}
            </Typography>
          </QuizHeader>

          <QuizInfo>
            <Typography variant="body1" sx={{ color: '#9E122C' }}>
              <strong>Subject:</strong> {selectedSubject?.name || 'N/A'}
            </Typography>
            <Typography variant="body1" sx={{ color: '#9E122C' }}>
              <strong>Difficulty:</strong> {selectedDifficulty}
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

              <RadioGroup value={selectedAnswer} onChange={handleAnswerChange}>
                {currentQuestion.choices.map((choice, index) => (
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
              onClick={handlePreviousQuestion}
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
              variant="outlined"
              onClick={handleExitQuiz}
              sx={{
                borderColor: '#8B4513',
                color: '#9E122C',
                '&:hover': {
                  borderColor: '#9E122C',
                  backgroundColor: '#F99D90'
                }
              }}
            >
              Save & Exit
            </NavigationButton>

            <NavigationButton
              variant="contained"
              onClick={currentQuestionIndex < questions.length - 1 ? handleNextQuestion : handleSubmitQuiz}
              disabled={!selectedAnswer || isSubmitting}
              sx={{
                backgroundColor: '#FBCB77',
                color: '#9E122C',
                '&:hover': {
                  backgroundColor: '#F99D90'
                }
              }}
            >
              {currentQuestionIndex === questions.length - 1 ? 'Submit' : 'Next'}
            </NavigationButton>
          </ButtonContainer>
        </QuizContainer>
      </Container>

      {/* Exit Dialog */}
      <Dialog
        open={openExitDialog}
        onClose={handleCloseExitDialog}
        PaperProps={{
          style: {
            backgroundColor: '#FCECDF',
            borderRadius: '12px',
            border: '2px solid #8B4513'
          }
        }}
      >
        <DialogTitle sx={{ fontFamily: '"Lilita One", sans-serif', color: '#9E122C' }}>
          Exit Quiz?
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: '#9E122C' }}>
            Are you sure you want to exit the quiz? Your progress will be saved and submitted.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={handleCloseExitDialog} 
            sx={{ color: '#9E122C' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleConfirmExit} 
            variant="contained"
            sx={{ 
              backgroundColor: '#FBCB77',
              color: '#9E122C',
              '&:hover': {
                backgroundColor: '#F99D90'
              }
            }}
          >
            Save & Exit
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Completion Dialog */}
      <Dialog
        open={quizCompleted}
        onClose={() => setQuizCompleted(false)}
        PaperProps={{
          style: {
            backgroundColor: '#FCECDF',
            borderRadius: '12px',
            border: '2px solid #8B4513'
          }
        }}
      >
        <DialogTitle sx={{ fontFamily: '"Lilita One", sans-serif', color: '#9E122C' }}>
          Quiz Completed
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: '#9E122C' }}>
            You've answered all questions. Would you like to submit your quiz now?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setQuizCompleted(false)} 
            sx={{ color: '#9E122C' }}
          >
            Review Answers
          </Button>
          <Button 
            onClick={handleSubmitQuiz}
            variant="contained"
            sx={{ 
              backgroundColor: '#FBCB77',
              color: '#9E122C',
              '&:hover': {
                backgroundColor: '#F99D90'
              }
            }}
          >
            Submit Quiz
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Warning Snackbar */}
      <Snackbar 
        open={openWarning} 
        autoHideDuration={6000} 
        onClose={() => setOpenWarning(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setOpenWarning(false)} 
          severity="warning" 
          sx={{ 
            width: '100%',
            backgroundColor: '#FBCB77',
            color: '#9E122C',
            '& .MuiAlert-icon': {
              color: '#9E122C'
            }
          }}
        >
          Warning: Leaving the quiz window is not allowed! ({warningCount}/3)
        </Alert>
      </Snackbar>
    </MainContainer>
  );
};

export default NormalQuiz;