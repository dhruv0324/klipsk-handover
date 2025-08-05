import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Box,
  Checkbox,
  FormControlLabel,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import styled from 'styled-components';
import { authorizedFetch } from '../utils/api';
import { useNavigate } from 'react-router-dom';

const StyledContainer = styled(Container)`
  padding: 20px;
  min-height: 100vh;
  background-color: #9E122C;
`;

const StyledPaper = styled(Paper)`
  padding: 24px;
  background-color: #FCECDF;
  border-radius: 12px;
  border: 3px solid #8B4513;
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
const questionTypes = ['MCQ']; // Extend as needed

// Helper to flatten tree with level info
function flattenTree(nodes, level = 0, parent = null) {
  let arr = [];
  nodes.forEach(node => {
    arr.push({ ...node, level, parent });
    if (node.children && node.children.length > 0) {
      arr = arr.concat(flattenTree(node.children, level + 1, node));
    }
  });
  return arr;
}

const AIQuestionGenerator = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    subject_id: '',
    difficulty: '',
    numQuestions: '',
    question_type: 'MCQ',
    additional_info: ''
  });
  const [subjectTree, setSubjectTree] = useState([]);
  const [flatSubjects, setFlatSubjects] = useState([]);
  const [subjectMode, setSubjectMode] = useState('insert'); // 'insert' or 'create'
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectParent, setNewSubjectParent] = useState('');
  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // Fetch subject tree
    authorizedFetch('http://127.0.0.1:8000/ai_generation/subjects')
      .then(res => res.json())
      .then(data => {
        setSubjectTree(data);
        setFlatSubjects(flattenTree(data));
      })
      .catch(() => {
        setSubjectTree([]);
        setFlatSubjects([]);
      });
  }, []);

  const handleInputChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSubjectSelect = (node) => {
    setFormData(prev => ({ ...prev, subject_id: node.id }));
    setNewSubjectParent(node.id);
  };

  const handleCreateSubject = async () => {
    // Call backend to create subject, then set subject_id
    const res = await authorizedFetch('http://127.0.0.1:8000/ai_generation/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newSubjectName, parent_id: newSubjectParent || null })
    });
    const data = await res.json();
    setFormData(prev => ({ ...prev, subject_id: data.id }));
    // Optionally refresh subject tree
    setSubjectMode('insert');
    window.location.reload(); // Reload the page to refresh the subject tree and dropdowns
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (!formData.subject_id || !formData.difficulty || !formData.numQuestions) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    if (formData.numQuestions > 15) {
      setError('Maximum 15 questions can be generated at once');
      setLoading(false);
      return;
    }

    try {
      const response = await authorizedFetch(
        'http://127.0.0.1:8000/ai_generation/generate',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData)
        }
      );

      if (!response.ok) {
        throw new Error('Failed to generate questions');
      }

      const data = await response.json();
      setGeneratedQuestions(data.questions);
      
      // Initialize selected state for all questions
      const initialSelected = {};
      data.questions.forEach(q => {
        initialSelected[q.question] = true;
      });
      setSelectedQuestions(initialSelected);
    } catch (err) {
      setError(err.message || 'Failed to generate questions');
    } finally {
      setLoading(false);
    }
  };

  const handleQuestionToggle = (question) => {
    setSelectedQuestions(prev => ({
      ...prev,
      [question]: !prev[question]
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const selectedQs = generatedQuestions.filter(q => selectedQuestions[q.question]);
      
      const response = await authorizedFetch(
        'http://127.0.0.1:8000/ai_generation/store',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(selectedQs)
        }
      );

      if (!response.ok) {
        throw new Error('Failed to store questions');
      }

      setSuccess(true);
      navigate('/question-bank');
    } catch (err) {
      setError(err.message || 'Failed to store questions');
    } finally {
      setLoading(false);
    }
  };

  // For insert: show all except root (level 0)
  const insertSubjects = flatSubjects.filter(s => s.level > 0);
  // For create: show all including root (level 0)
  const createSubjects = flatSubjects;

  return (
    <StyledContainer maxWidth="lg">
      <StyledPaper elevation={3}>
        <Typography variant="h4" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
          AI Question Generator
        </Typography>

        <Box sx={{ mt: 2 }}>
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Choose Subject Mode</InputLabel>
            <Select value={subjectMode} onChange={e => setSubjectMode(e.target.value)}>
              <MenuItem value="insert">Insert into Existing Subject</MenuItem>
              <MenuItem value="create">Create New Subject</MenuItem>
            </Select>
          </FormControl>
          {subjectMode === 'insert' && (
            <Box sx={{ mt: 2 }}>
              <Typography>Select a Subject (All except Root):</Typography>
              <FormControl fullWidth margin="normal" required>
                <InputLabel>Subject</InputLabel>
                <Select
                  value={formData.subject_id}
                  onChange={e => setFormData(prev => ({ ...prev, subject_id: e.target.value }))}
                >
                  {insertSubjects.map(node => (
                    <MenuItem key={node.id} value={node.id}>
                      <span style={{ paddingLeft: node.level * 20 }}>
                        {Array(node.level).fill('—').join('')}&nbsp;{node.name}
                      </span>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {formData.subject_id && <Chip label={`Selected Subject ID: ${formData.subject_id}`} sx={{ mt: 1 }} />}
            </Box>
          )}
          {subjectMode === 'create' && (
            <Box sx={{ mt: 2 }}>
              <Typography>Select Parent Subject (Including Root):</Typography>
              <FormControl fullWidth margin="normal" required>
                <InputLabel>Parent Subject</InputLabel>
                <Select
                  value={newSubjectParent}
                  onChange={e => setNewSubjectParent(e.target.value)}
                >
                  {createSubjects.map(node => (
                    <MenuItem key={node.id} value={node.id}>
                      <span style={{ paddingLeft: node.level * 20 }}>
                        {Array(node.level).fill('—').join('')}&nbsp;{node.name}
                      </span>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                fullWidth
                label="New Subject Name"
                value={newSubjectName}
                onChange={e => setNewSubjectName(e.target.value)}
                sx={{ mt: 2 }}
              />
              <StyledButton
                variant="contained"
                sx={{ mt: 1 }}
                onClick={handleCreateSubject}
                disabled={!newSubjectName || !newSubjectParent}
              >
                Create Subject
              </StyledButton>
              {formData.subject_id && <Chip label={`Created Subject ID: ${formData.subject_id}`} sx={{ mt: 1 }} />}
            </Box>
          )}
        </Box>

        <Box component="form" onSubmit={handleGenerate} sx={{ mt: 3 }}>
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Question Type</InputLabel>
            <Select value={formData.question_type} onChange={handleInputChange('question_type')}>
              {questionTypes.map(type => (
                <MenuItem key={type} value={type}>{type}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth margin="normal" required>
            <InputLabel>Difficulty</InputLabel>
            <Select value={formData.difficulty} onChange={handleInputChange('difficulty')}>
              {difficulties.map(level => (
                <MenuItem key={level} value={level}>{level}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            required
            type="number"
            label="Number of Questions"
            value={formData.numQuestions}
            onChange={handleInputChange('numQuestions')}
            margin="normal"
            inputProps={{ min: 1, max: 15 }}
          />

          <TextField
            fullWidth
            label="Additional Info (optional)"
            value={formData.additional_info}
            onChange={handleInputChange('additional_info')}
            margin="normal"
            multiline
            minRows={2}
          />

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mt: 2 }}>
              Questions saved successfully!
            </Alert>
          )}

          <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <StyledButton
              variant="contained"
              onClick={() => navigate('/question-bank')}
            >
              Cancel
            </StyledButton>
            <StyledButton
              type="submit"
              variant="contained"
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Generate Questions'}
            </StyledButton>
          </Box>
        </Box>

        {generatedQuestions.length > 0 && (
          <>
            <Typography variant="h5" sx={{ mt: 4, mb: 2, color: '#9E122C' }}>
              Generated Questions
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={Object.values(selectedQuestions).every(v => v)}
                        onChange={() => {
                          const allSelected = Object.values(selectedQuestions).every(v => v);
                          const newSelected = {};
                          generatedQuestions.forEach(q => {
                            newSelected[q.question] = !allSelected;
                          });
                          setSelectedQuestions(newSelected);
                        }}
                      />
                    </TableCell>
                    <TableCell>Question</TableCell>
                    <TableCell>Choices</TableCell>
                    <TableCell>Correct Answer</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {generatedQuestions.map((question, idx) => (
                    <TableRow key={idx}>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selectedQuestions[question.question] || false}
                          onChange={() => handleQuestionToggle(question.question)}
                        />
                      </TableCell>
                      <TableCell>{question.question}</TableCell>
                      <TableCell>
                        {question.choices.map((choice, i) => (
                          <Chip
                            key={i}
                            label={choice}
                            sx={{ m: 0.5 }}
                            color={choice === question.correct_answer ? "success" : "default"}
                          />
                        ))}
                      </TableCell>
                      <TableCell>{question.correct_answer}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <StyledButton
                variant="contained"
                onClick={handleSubmit}
                disabled={loading || !Object.values(selectedQuestions).some(v => v)}
              >
                {loading ? <CircularProgress size={24} /> : 'Save Selected Questions'}
              </StyledButton>
            </Box>
          </>
        )}
      </StyledPaper>
    </StyledContainer>
  );
};

export default AIQuestionGenerator;