import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  CircularProgress,
  Alert,
  Chip,
  Checkbox,
  FormControlLabel,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import styled from 'styled-components';
import { authorizedFetch } from '../utils/api';
import { useNavigate } from 'react-router-dom';

const MainContainer = styled(Container)`
  padding: 20px;
  min-height: 100vh;
  background-color: #9E122C;
  font-family: "Lilita One", sans-serif;
`;

const StyledPaper = styled(Paper)`
  padding: 24px;
  background-color: #FCECDF;
  border-radius: 12px;
  border: 3px solid #8B4513;
`;

const SplitScreen = styled(Box)`
  display: flex;
  gap: 32px;
  margin-top: 24px;
`;

const TreePanel = styled(Box)`
  width: 320px;
  min-width: 220px;
  background: #FFF5E6;
  border-radius: 10px;
  border: 2px solid #FBCB77;
  padding: 18px 12px;
  font-family: "Lilita One", sans-serif;
`;

const TreeNode = styled(Box)`
  padding: 8px 12px;
  margin: 4px 0;
  border-radius: 6px;
  cursor: pointer;
  background: ${({ selected }) => (selected ? '#FBCB77' : 'transparent')};
  color: #9E122C;
  font-weight: ${({ selected }) => (selected ? 'bold' : 'normal')};
  &:hover {
    background: #FBCB77;
  }
`;

const StyledTableContainer = styled(TableContainer)`
  max-height: 600px;
  margin-top: 0;
  .MuiTableCell-head {
    background-color: #FBCB77;
    color: #9E122C;
    font-weight: bold;
    font-family: "Lilita One", sans-serif;
  }
  .MuiTableCell-body {
    color: #9E122C;
  }
`;

const difficulties = ['Easy', 'Medium', 'Hard'];

const QuestionTree = () => {
  const [subjectStack, setSubjectStack] = useState([]); // stack of {id, name}
  const [currentRoot, setCurrentRoot] = useState(null); // {id, name}
  const [currentChildren, setCurrentChildren] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [loadingTree, setLoadingTree] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [showSubcategories, setShowSubcategories] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [editFormData, setEditFormData] = useState({
    subject: '',
    question: '',
    choices: [],
    correct_answer: '',
    explanation: '',
    difficulty: ''
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState(null);
  const navigate = useNavigate();

  // On mount, fetch root subjects and select the first as default
  useEffect(() => {
    fetchAndSetDbRoot();
    // eslint-disable-next-line
  }, []);

  // When subjectStack changes (navigating up/down), fetch children
  useEffect(() => {
    if (subjectStack.length > 0) {
      fetchSubjectTree(subjectStack[subjectStack.length - 1]?.id);
    }
  }, [subjectStack]);

  // Fetch questions when currentRoot, showSubcategories, or selectedDifficulty changes
  useEffect(() => {
    if (currentRoot) {
      fetchQuestions();
    }
    // eslint-disable-next-line
  }, [currentRoot, showSubcategories, selectedDifficulty]);

  // Fetch root subjects (parent_id null), set first as default root
  const fetchAndSetDbRoot = async () => {
    setLoadingTree(true);
    setError(null);
    try {
      const url = 'http://127.0.0.1:8000/question_tree/subjects/tree';
      const response = await authorizedFetch(url);
      if (!response.ok) throw new Error('Failed to fetch subject tree');
      const data = await response.json();
      const roots = data.tree || [];
      if (roots.length > 0) {
        // Set the first root as current root
        setCurrentRoot({ id: roots[0].id, name: roots[0].name });
        setSubjectStack([{ id: roots[0].id, name: roots[0].name }]);
        // Set its children
        setCurrentChildren(roots[0].children || []);
        setShowSubcategories(true);
      } else {
        setCurrentRoot(null);
        setCurrentChildren([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingTree(false);
    }
  };

  // Fetch children for a given parentId (used for navigation)
  const fetchSubjectTree = async (parentId = null) => {
    setLoadingTree(true);
    setError(null);
    try {
      let url = 'http://127.0.0.1:8000/question_tree/subjects/tree';
      if (parentId) url += `?parent_id=${parentId}`;
      const response = await authorizedFetch(url);
      if (!response.ok) throw new Error('Failed to fetch subject tree');
      const data = await response.json();
      const tree = data.tree || [];
      if (tree.length > 0) {
        setCurrentChildren(tree[0].children || []);
      } else {
        setCurrentChildren([]);
      }
      if (parentId) {
        const stackTop = subjectStack[subjectStack.length - 1];
        setCurrentRoot(stackTop);
        setShowSubcategories(true);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingTree(false);
    }
  };

  const fetchQuestions = async () => {
    setLoadingQuestions(true);
    setError(null);
    try {
      let url = 'http://127.0.0.1:8000/question_tree?';
      if (currentRoot?.id) {
        url += `subject_id=${currentRoot.id}&include_subcategories=${showSubcategories}`;
      }
      if (selectedDifficulty) {
        url += `${url.endsWith('?') ? '' : '&'}difficulty=${selectedDifficulty}`;
      }
      const response = await authorizedFetch(url);
      if (!response.ok) throw new Error('Failed to fetch questions');
      const data = await response.json();
      setQuestions(data.questions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleTreeNodeClick = (node) => {
    setSubjectStack([...subjectStack, { id: node.id, name: node.name }]);
  };

  const handleBack = () => {
    if (subjectStack.length > 0) {
      const newStack = [...subjectStack];
      newStack.pop();
      setSubjectStack(newStack);
    }
  };

  const handleEdit = (question) => {
    setEditingQuestion(question);
    setEditFormData({
      subject: question.subject,
      question: question.question,
      choices: question.choices,
      correct_answer: question.correct_answer,
      explanation: question.explanation || '',
      difficulty: question.stats.difficulty
    });
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async () => {
    try {
      const response = await authorizedFetch(
        `http://127.0.0.1:8000/question_tree/${editingQuestion.question_id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(editFormData)
        }
      );
      if (!response.ok) throw new Error('Failed to update question');
      await fetchQuestions();
      setEditDialogOpen(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleInputChange = (field) => (event) => {
    if (field === 'choices') {
      const choices = event.target.value.split('\n').filter(c => c.trim());
      setEditFormData(prev => ({
        ...prev,
        [field]: choices
      }));
    } else {
      setEditFormData(prev => ({
        ...prev,
        [field]: event.target.value
      }));
    }
  };

  const handleDelete = (question) => {
    setQuestionToDelete(question);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      const response = await authorizedFetch(
        `http://127.0.0.1:8000/question_tree/${questionToDelete.question_id}`,
        { method: 'DELETE' }
      );
      if (!response.ok) throw new Error('Failed to delete question');
      await fetchQuestions();
      setDeleteDialogOpen(false);
      setQuestionToDelete(null);
    } catch (err) {
      setError(err.message);
    }
  };

  // --- UI ---
  return (
    <MainContainer maxWidth="xl">
      <Box sx={{ mb: 2 }}>
        <Button
          variant="contained"
          sx={{
            backgroundColor: '#FBCB77',
            color: '#9E122C',
            fontFamily: '"Lilita One", sans-serif',
            '&:hover': { backgroundColor: '#F99D90' }
          }}
          onClick={() => navigate('/dashboard')}
        >
          ← Back to Dashboard
        </Button>
      </Box>
      <StyledPaper elevation={3}>
        <Typography variant="h4" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
          Question Tree
        </Typography>
        <SplitScreen>
          {/* Left: Subject Tree */}
          <TreePanel>
            <Box display="flex" alignItems="center" mb={1}>
              {subjectStack.length > 1 && (
                <IconButton size="small" onClick={handleBack} sx={{ mr: 1 }}>
                  <ArrowBackIcon />
                </IconButton>
              )}
              <Typography variant="h6" sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
                {currentRoot?.name}
              </Typography>
            </Box>
            {loadingTree ? (
              <Box display="flex" justifyContent="center" p={2}><CircularProgress size={24} /></Box>
            ) : (
              <Box>
                {currentChildren.length === 0 && (
                  <Typography variant="body2" sx={{ color: '#9E122C', opacity: 0.7 }}>
                    No subcategories.
                  </Typography>
                )}
                {currentChildren.map(child => (
                  <TreeNode
                    key={child.id}
                    onClick={() => handleTreeNodeClick(child)}
                    selected={subjectStack[subjectStack.length - 1]?.id === child.id}
                  >
                    {child.name}
                  </TreeNode>
                ))}
              </Box>
            )}
          </TreePanel>
          {/* Right: Questions List */}
          <Box flex={1}>
            <Box display="flex" alignItems="center" gap={2} mb={2}>
              <FormControl sx={{ minWidth: 180, background: '#FFF5E6', borderRadius: 1 }}>
                <InputLabel>Difficulty</InputLabel>
                <Select
                  value={selectedDifficulty}
                  onChange={e => setSelectedDifficulty(e.target.value)}
                  label="Difficulty"
                  size="small"
                >
                  <MenuItem value="">All</MenuItem>
                  {difficulties.map(difficulty => (
                    <MenuItem key={difficulty} value={difficulty}>{difficulty}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={showSubcategories}
                    onChange={e => setShowSubcategories(e.target.checked)}
                    // Disable if at root node (only one item in stack)
                    disabled={subjectStack.length === 1}
                  />
                }
                label="Show questions from sub categories"
                sx={{ ml: 2 }}
              />
            </Box>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            {loadingQuestions ? (
              <Box display="flex" justifyContent="center" p={3}>
                <CircularProgress />
              </Box>
            ) : (
              <StyledTableContainer component={Paper}>
                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell>Subject</TableCell>
                      <TableCell>Question</TableCell>
                      <TableCell>Difficulty</TableCell>
                      <TableCell>Success Rate</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {questions.map((question) => (
                      <TableRow key={question.question_id}>
                        <TableCell>{question.subject}</TableCell>
                        <TableCell>{question.question}</TableCell>
                        <TableCell>
                          <Chip
                            label={question.stats.difficulty}
                            color={
                              question.stats.difficulty === 'Easy' ? 'success' :
                              question.stats.difficulty === 'Medium' ? 'warning' : 'error'
                            }
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          {question.stats.correct_percentage}%
                          <Typography variant="caption" display="block">
                            ({question.stats.times_correct}/{question.stats.times_attempted})
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <IconButton
                            onClick={() => handleEdit(question)}
                            size="small"
                            sx={{ color: '#9E122C' }}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            onClick={() => handleDelete(question)}
                            size="small"
                            sx={{ color: '#9E122C' }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </StyledTableContainer>
            )}
          </Box>
        </SplitScreen>
      </StyledPaper>
      {/* Edit Dialog */}
      <Dialog 
        open={editDialogOpen} 
        onClose={() => setEditDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          style: {
            backgroundColor: '#FCECDF',
            borderRadius: '12px',
            border: '2px solid #8B4513'
          }
        }}
      >
        <DialogTitle sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
          Edit Question
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Subject</InputLabel>
              <Select
                value={editFormData.subject}
                onChange={handleInputChange('subject')}
                label="Subject"
              >
                {/* You may want to fetch and list all subjects here */}
                <MenuItem value={editFormData.subject}>{editFormData.subject}</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Question"
              value={editFormData.question}
              onChange={handleInputChange('question')}
              multiline
              rows={2}
            />
            <TextField
              fullWidth
              label="Choices (one per line)"
              value={editFormData.choices.join('\n')}
              onChange={handleInputChange('choices')}
              multiline
              rows={4}
            />
            <TextField
              fullWidth
              label="Correct Answer"
              value={editFormData.correct_answer}
              onChange={handleInputChange('correct_answer')}
            />
            <TextField
              fullWidth
              label="Explanation"
              value={editFormData.explanation}
              onChange={handleInputChange('explanation')}
              multiline
              rows={2}
            />
            <FormControl fullWidth>
              <InputLabel>Difficulty</InputLabel>
              <Select
                value={editFormData.difficulty}
                onChange={handleInputChange('difficulty')}
                label="Difficulty"
              >
                {difficulties.map(difficulty => (
                  <MenuItem key={difficulty} value={difficulty}>{difficulty}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setEditDialogOpen(false)}
            sx={{ color: '#9E122C' }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleEditSubmit}
            variant="contained"
            sx={{ 
              backgroundColor: '#FBCB77',
              color: '#9E122C',
              '&:hover': {
                backgroundColor: '#F99D90'
              }
            }}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle sx={{ fontFamily: '"Lilita One", sans-serif' }}>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this question? This action cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </MainContainer>
  );
};

export default QuestionTree;