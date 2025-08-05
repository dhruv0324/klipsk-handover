import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container, Paper, Typography, TextField, Select, MenuItem, FormControl,
  InputLabel, Checkbox, FormControlLabel, Button, Box, Alert, CircularProgress
} from '@mui/material';
import styled from 'styled-components';
import { authorizedFetch } from '../utils/api';

const StyledContainer = styled(Container)`
  padding: 20px;
  min-height: 100vh;
  background-color: #9E122C;
`;

const StyledPaper = styled(Paper)`
  padding: 24px;
  background-color:rgb(224, 189, 179);
  border-radius: 12px;
  border: 3px solid #8B4513;
`;

const QuestionList = styled(Paper)`
  margin-top: 20px;
  padding: 16px;
  max-height: 400px;
  overflow-y: auto;
  background-color:#ffe6e6;
  border: 2px solid #8B4513;
`;

const StyledButton = styled(Button)`
  background-color: #FBCB77;
  color: #9E122C;
  font-family: "Lilita One", sans-serif;
  &:hover {
    background-color: #F99D90;
  }
`;

const difficulties = ['Easy', 'Medium', 'Hard'];

const EditQuiz = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [difficulty, setDifficulty] = useState('');
  const [quizName, setQuizName] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch quiz details
        const quizRes = await authorizedFetch(`http://127.0.0.1:8000/preset_quiz/${quizId}`);
        if (!quizRes.ok) throw new Error('Failed to fetch quiz');
        const quizData = await quizRes.json();

        // Set quiz data
        const quizObj = quizData.quiz;
        if (!quizObj) {
          throw new Error('Quiz not found');
        }

        setQuiz(quizObj);
        setQuizName(quizObj.quiz_name);
        setDifficulty(quizObj.difficulty);

        // Get currently selected questions from the quiz data response
        const selectedQuestionIds = quizData.questions.map(q => q.question_id);
        setSelectedQuestions(selectedQuestionIds);

        // Fetch all questions for this subject and its children
        const allQuestionsRes = await authorizedFetch(
          `http://127.0.0.1:8000/question_tree?subject_id=${quizObj.subject_id}&include_subcategories=true`
        );
        if (!allQuestionsRes.ok) throw new Error('Failed to fetch questions');
        const allQuestionsData = await allQuestionsRes.json();

        // Create a Set of selected question IDs for efficient lookup
        const selectedSet = new Set(selectedQuestionIds);

        // Sort questions: selected ones first, then the rest
        const sortedQuestions = [
          ...allQuestionsData.questions.filter(q => selectedSet.has(q.question_id)),
          ...allQuestionsData.questions.filter(q => !selectedSet.has(q.question_id))
        ];

        setQuestions(sortedQuestions);

      } catch (err) {
        console.error('Error fetching quiz:', err);
        setError('Failed to load quiz or questions.');
        setQuiz(null);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [quizId]);

  const handleQuestionSelect = (questionId) => {
    setSelectedQuestions(prev =>
      prev.includes(questionId)
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    );
  };

  const handleSave = async () => {
    if (!quizName || !difficulty || selectedQuestions.length === 0) {
      setError('Please fill in all fields and select at least one question.');
      return;
    }
    setSaving(true);
    try {
      const response = await authorizedFetch(`http://127.0.0.1:8000/preset_quiz/${quizId}/update`, {
        method: 'PUT',
        body: JSON.stringify({
          quiz_name: quizName,
          difficulty,
          question_ids: selectedQuestions
        })
      });
      if (!response.ok) throw new Error('Failed to update quiz');
      navigate('/prepare-quiz');
    } catch (err) {
      setError('Failed to update quiz. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <StyledContainer maxWidth="md">
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      </StyledContainer>
    );
  }

  if (error) {
    return (
      <StyledContainer maxWidth="md">
        <Alert severity="error">{error}</Alert>
      </StyledContainer>
    );
  }

  if (!quiz) {
    return (
      <StyledContainer maxWidth="md">
        <Alert severity="error">Quiz not found.</Alert>
      </StyledContainer>
    );
  }

  return (
    <StyledContainer maxWidth="md">
      <StyledPaper elevation={3}>
        <Typography variant="h4" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
          Edit Quiz
        </Typography>
        <Box sx={{ mt: 3, color: '#9E122C' }}>
          <TextField
            fullWidth
            label="Quiz Name"
            value={quizName}
            onChange={(e) => setQuizName(e.target.value)}
            margin="normal"
            required
          />
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Difficulty</InputLabel>
            <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              {difficulties.map(diff => (
                <MenuItem key={diff} value={diff}>{diff}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Subject"
            value={quiz?.subject || ''}
            margin="normal"
            InputProps={{ readOnly: true }}
            disabled
          />
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
          <QuestionList>
            <Typography variant="h6" gutterBottom sx={{ color: '#9E122C' }}>
              Select Questions ({selectedQuestions.length} selected)
            </Typography>
            {questions.length === 0 ? (
              <Typography variant="body2" sx={{ color: '#9E122C', opacity: 0.7 }}>
                No questions available for this subject.
              </Typography>
            ) : questions.map((question) => (
              <FormControlLabel
                key={question.question_id}
                control={
                  <Checkbox
                    checked={selectedQuestions.includes(question.question_id)}
                    onChange={() => handleQuestionSelect(question.question_id)}
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <span>{question.question || 'No question text'}</span>
                    <Box
                      component="span"
                      sx={{
                        ml: 1,
                        px: 1.2,
                        py: 0.2,
                        borderRadius: 1,
                        fontSize: '0.85em',
                        fontWeight: 600,
                        color: '#fff',
                        backgroundColor:
                          (question.stats?.difficulty === 'Easy')
                            ? '#4caf50'
                            : (question.stats?.difficulty === 'Medium')
                            ? '#ff9800'
                            : '#f44336'
                      }}
                    >
                      {question.stats?.difficulty || 'Medium'}
                    </Box>
                    <Box
                      component="span"
                      sx={{
                        px: 1.2,
                        py: 0.2,
                        borderRadius: 1,
                        fontSize: '0.85em',
                        fontWeight: 600,
                        color: '#fff',
                        backgroundColor: '#8B4513'
                      }}
                    >
                      {question.subject}
                    </Box>
                  </Box>
                }
                sx={{
                  display: 'block',
                  mb: 1,
                  '.MuiFormControlLabel-label': {
                    color: '#9E122C'
                  }
                }}
              />
            ))}
          </QuestionList>
          <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <StyledButton
              variant="contained"
              onClick={() => navigate('/prepare-quiz')}
              disabled={saving}
            >
              Cancel
            </StyledButton>
            <StyledButton
              variant="contained"
              onClick={handleSave}
              disabled={saving}
            >
              Save Changes
            </StyledButton>
          </Box>
        </Box>
      </StyledPaper>
    </StyledContainer>
  );
};

export default EditQuiz;
