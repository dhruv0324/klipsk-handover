import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Checkbox,
  FormControlLabel,
  Button,
  Box,
  Alert,
  CircularProgress,
} from '@mui/material';
import styled from 'styled-components';
import { authorizedFetch } from '../utils/api';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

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

const subjects = ['General Knowledge', 'History', 'Environmental Science'];
const difficulties = ['Easy', 'Medium', 'Hard'];

// Styled for subject tree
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
  color: #9E122C;
  font-weight: ${({ selected }) => (selected ? 'bold' : 'normal')};
  display: flex;
  align-items: center;
  &:hover {
    background: #FBCB77;
  }
`;

export const PrepareQuiz = () => {
  const navigate = useNavigate();
  const [quizName, setQuizName] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [questions, setQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [presetQuizzes, setPresetQuizzes] = useState([]);
  const [quizzesLoading, setQuizzesLoading] = useState(false);
  const [quizzesError, setQuizzesError] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [quizToDelete, setQuizToDelete] = useState(null);
  const [subjectTree, setSubjectTree] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null); // {id, name}
  const [expandedNodes, setExpandedNodes] = useState({});

  useEffect(() => {
    const fetchQuestions = async () => {
      if (!selectedSubject) {
        setQuestions([]);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        // Use subject_id and include_subcategories=true to get questions from selected subject and its children
        let url = `http://127.0.0.1:8000/question_tree?subject_id=${selectedSubject.id}&include_subcategories=true`;
        const response = await authorizedFetch(url);
        if (!response.ok) throw new Error('Failed to fetch questions');
        const data = await response.json();
        setQuestions(data.questions || []);
      } catch (err) {
        setError('Failed to load questions. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, [selectedSubject]);

  useEffect(() => {
    const fetchTree = async () => {
      try {
        const url = 'http://127.0.0.1:8000/question_tree/subjects/tree';
        const response = await authorizedFetch(url);
        if (!response.ok) throw new Error('Failed to fetch subject tree');
        const data = await response.json();
        setSubjectTree(data.tree || []);
      } catch (err) {
        setError('Failed to load subject tree.');
      }
    };
    fetchTree();
  }, []);

  // Fetch all preset quizzes
  useEffect(() => {
    const fetchPresetQuizzes = async () => {
      setQuizzesLoading(true);
      setQuizzesError(null);
      try {
        const response = await authorizedFetch('http://127.0.0.1:8000/preset_quiz/all');
        if (!response.ok) throw new Error('Failed to fetch quizzes');
        const data = await response.json();
        setPresetQuizzes(data);
      } catch (err) {
        setQuizzesError('Failed to load quizzes. Please try again.');
      } finally {
        setQuizzesLoading(false);
      }
    };
    fetchPresetQuizzes();
  }, []);

  const handleQuestionSelect = (questionId) => {
    setSelectedQuestions(prev => {
      if (prev.includes(questionId)) {
        return prev.filter(id => id !== questionId);
      }
      return [...prev, questionId];
    });
  };

  // Helper to reload quizzes after creation
  const reloadPresetQuizzes = async () => {
    setQuizzesLoading(true);
    setQuizzesError(null);
    try {
      const response = await authorizedFetch('http://127.0.0.1:8000/preset_quiz/all');
      if (!response.ok) throw new Error('Failed to fetch quizzes');
      const data = await response.json();
      setPresetQuizzes(data);
    } catch (err) {
      setQuizzesError('Failed to load quizzes. Please try again.');
    } finally {
      setQuizzesLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!quizName || !selectedSubject || !difficulty || selectedQuestions.length === 0) {
      setError('Please fill in all fields and select at least one question.');
      return;
    }

    try {
      const response = await authorizedFetch('http://127.0.0.1:8000/preset_quiz/create', {
        method: 'POST',
        body: JSON.stringify({
          quiz_name: quizName,
          subject_id: selectedSubject.id, // <-- use subject_id
          difficulty,
          question_ids: selectedQuestions
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create quiz');
      }

      // Reload the page after successful creation
      window.location.reload();
    } catch (err) {
      console.error('Error creating quiz:', err);
      setError('Failed to create quiz. Please try again.');
    }
  };

  const handleDeleteClick = (quiz) => {
    setQuizToDelete(quiz);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!quizToDelete) return;
    try {
      const response = await authorizedFetch(`http://127.0.0.1:8000/preset_quiz/${quizToDelete.quiz_id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete quiz');
      setDeleteDialogOpen(false);
      setQuizToDelete(null);
      await reloadPresetQuizzes();
    } catch (err) {
      setQuizzesError('Failed to delete quiz. Please try again.');
      setDeleteDialogOpen(false);
      setQuizToDelete(null);
    }
  };

  const handleEditClick = (quiz) => {
    navigate(`/edit-quiz/${quiz.quiz_id}`);
  };

  // Subject tree rendering helpers
  const handleExpandToggle = (id) => {
    setExpandedNodes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Recursively render all levels of the subject tree (show all descendants)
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

  return (
    <StyledContainer maxWidth="md">
      <Box sx={{ mb: 2 }}>
        <StyledButton variant="contained" onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </StyledButton>
      </Box>
      <StyledPaper elevation={3} sx={{backgroundColor:'#ffe6e6'}}>
        <Typography variant="h4" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif',backgroundColor:'#ffe6e6' }}>
          Create New Quiz
        </Typography>

        <Box component="form" sx={{ mt: 3 ,color:'#9E122C' ,backgroundColor:'#ffe6e6'}}>
          <TextField
            fullWidth
            label="Quiz Name"
            value={quizName}
            onChange={(e) => setQuizName(e.target.value)}
            margin="normal"
            required
          />

          {/* Subject Tree Selection */}
          <Box sx={{ mt: 2, mb: 2 }}>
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

          <FormControl fullWidth margin="normal" required>
            <InputLabel>Difficulty</InputLabel>
            <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              {difficulties.map(diff => (
                <MenuItem key={diff} value={diff}>{diff}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}

          {loading ? (
            <Box display="flex" justifyContent="center" mt={4}>
              <CircularProgress />
            </Box>
          ) : questions.length > 0 && (
            <QuestionList>
              <Typography variant="h6" gutterBottom sx={{ color: '#9E122C' }}>
                Select Questions ({selectedQuestions.length} selected)
              </Typography>
              {questions.map((question) => (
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
                      <span>{question.question}</span>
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
                            question.stats?.difficulty === 'Easy'
                              ? '#4caf50'
                              : question.stats?.difficulty === 'Medium'
                              ? '#ff9800'
                              : '#f44336'
                        }}
                      >
                        {question.stats?.difficulty || 'Medium'}
                      </Box>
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
          )}

          <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <StyledButton
              variant="contained"
              onClick={() => {
                setQuizName('');
                setSelectedSubject(null);
                setDifficulty('');
                setSelectedQuestions([]);
                setError(null);
              }}
            >
              Cancel
            </StyledButton>
            <StyledButton
              variant="contained"
              onClick={handleSubmit}
              disabled={!quizName || !selectedSubject || !difficulty || selectedQuestions.length === 0}
            >
              Create Quiz
            </StyledButton>
          </Box>
        </Box>
      </StyledPaper>

      {/* Preset Quizzes Section */}
      <StyledPaper elevation={2} sx={{ mt: 4, backgroundColor: '#fff8f0' }}>
        <Typography variant="h5" sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif', mb: 2 }}>
          All Preset Quizzes
        </Typography>
        {quizzesLoading ? (
          <Box display="flex" justifyContent="center" mt={2}>
            <CircularProgress />
          </Box>
        ) : quizzesError ? (
          <Alert severity="error">{quizzesError}</Alert>
        ) : presetQuizzes.length === 0 ? (
          <Typography>No quizzes found.</Typography>
        ) : (
          <Box>
            {presetQuizzes.map((quiz) => (
              <Paper
                key={quiz.quiz_id}
                sx={{
                  mb: 2,
                  p: 2,
                  border: '2px solid #8B4513',
                  borderRadius: 2,
                  backgroundColor: '#fcecdf'
                }}
              >
                <Typography variant="h6" sx={{ color: '#9E122C' }}>
                  {quiz.quiz_name}
                </Typography>
                <Typography variant="body2" sx={{ color: '#8B4513' }}>
                  Subject: {quiz.subject} | Difficulty: {quiz.difficulty} | Total Questions: {quiz.total_questions}
                </Typography>
                <Typography variant="body2" sx={{ color: '#8B4513' }}>
                  Created At: {quiz.created_at ? new Date(quiz.created_at).toLocaleString() : 'N/A'}
                </Typography>
                <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                  <StyledButton size="small" variant="contained" onClick={() => handleEditClick(quiz)}>
                    Edit
                  </StyledButton>
                  <StyledButton size="small" variant="contained" color="error" onClick={() => handleDeleteClick(quiz)}>
                    Delete
                  </StyledButton>
                </Box>
              </Paper>
            ))}
          </Box>
        )}
      </StyledPaper>
      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete the quiz "{quizToDelete?.quiz_name}"?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button color="error" onClick={handleDeleteConfirm}>Delete</Button>
        </DialogActions>
      </Dialog>
    </StyledContainer>
  );
};
