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
  Alert,
  CircularProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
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
const questionTypes = ['MCQ', 'True/False', 'Value Insert'];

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

const ManualQuestionEntry = () => {
  const navigate = useNavigate();
  // Subject tree state
  const [subjectTree, setSubjectTree] = useState([]);
  const [flatSubjects, setFlatSubjects] = useState([]);
  const [subjectMode, setSubjectMode] = useState('insert'); // 'insert' or 'create'
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectParent, setNewSubjectParent] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  // Question type and form state
  const [questionType, setQuestionType] = useState('MCQ');
  const [formData, setFormData] = useState({
    question: '',
    choices: ['', '', '', ''],
    correct_answer: '',
    explanation: '',
    difficulty: ''
  });
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  // Bulk upload state
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(null);
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
  const [tab, setTab] = useState(0);

  useEffect(() => {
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

  // Subject selection logic
  const insertSubjects = flatSubjects.filter(s => s.level > 0);
  const createSubjects = flatSubjects;

  const handleInputChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleChoiceChange = (index) => (event) => {
    const newChoices = [...formData.choices];
    newChoices[index] = event.target.value;
    setFormData(prev => ({
      ...prev,
      choices: newChoices
    }));
  };

  const handleSubjectSelect = (id) => {
    setSelectedSubjectId(id);
    setNewSubjectParent(id);
  };

  const handleCreateSubject = async () => {
    const res = await authorizedFetch('http://127.0.0.1:8000/ai_generation/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newSubjectName, parent_id: newSubjectParent || null })
    });
    const data = await res.json();
    setSelectedSubjectId(data.id);
    setSubjectMode('insert');
    window.location.reload();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    // Validate
    if (!selectedSubjectId || !formData.question || !formData.difficulty) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }
    if (questionType === 'MCQ') {
      if (!formData.correct_answer || formData.choices.some(choice => !choice)) {
        setError('Please fill in all choices and select the correct answer');
        setLoading(false);
        return;
      }
      if (!formData.choices.includes(formData.correct_answer)) {
        setError('The correct answer must be one of the choices');
        setLoading(false);
        return;
      }
    }
    // TODO: Add validation for other types if/when implemented

    try {
      const response = await authorizedFetch(
        'http://127.0.0.1:8000/questionnaire/add',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            subject_id: selectedSubjectId,
            question: formData.question,
            question_type: questionType,
            choices: questionType === 'MCQ' ? formData.choices : [],
            correct_answer: formData.correct_answer,
            explanation: formData.explanation || '',
            difficulty: formData.difficulty
          })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to add question');
      }

      setSuccess(true);
      setFormData({
        question: '',
        choices: ['', '', '', ''],
        correct_answer: '',
        explanation: '',
        difficulty: ''
      });
    } catch (err) {
      setError(err.message || 'Failed to add question. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Bulk upload logic
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    setUploadError(null);
    setUploadSuccess(null);
    if (!file) return;
    if (!selectedSubjectId) {
      setUploadError('Please select a subject before uploading.');
      return;
    }
    setUploadLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('subject_id', selectedSubjectId); // Add subject_id to FormData

      const response = await authorizedFetch(
        'http://127.0.0.1:8000/questionnaire/upload-spreadsheet',
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to upload spreadsheet');
      }
      const data = await response.json();
      setUploadSuccess(data.message || 'Spreadsheet uploaded successfully!');
    } catch (err) {
      setUploadError(err.message || 'Failed to upload spreadsheet.');
    } finally {
      setUploadLoading(false);
      event.target.value = '';
    }
  };

  // UI for subject selection
  const renderSubjectSelection = () => (
    <Box sx={{ mb: 2 }}>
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
              value={selectedSubjectId}
              onChange={e => handleSubjectSelect(e.target.value)}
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
          {selectedSubjectId && <Chip label={`Selected Subject ID: ${selectedSubjectId}`} sx={{ mt: 1 }} />}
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
          {selectedSubjectId && <Chip label={`Created Subject ID: ${selectedSubjectId}`} sx={{ mt: 1 }} />}
        </Box>
      )}
    </Box>
  );

  // UI for MCQ entry
  const renderMCQForm = () => (
    <>
      <TextField
        fullWidth
        required
        label="Question"
        multiline
        rows={3}
        value={formData.question}
        onChange={handleInputChange('question')}
        margin="normal"
      />
      {formData.choices.map((choice, index) => (
        <TextField
          key={index}
          fullWidth
          required
          label={`Option ${index + 1}`}
          value={choice}
          onChange={handleChoiceChange(index)}
          margin="normal"
        />
      ))}
      <FormControl fullWidth margin="normal" required>
        <InputLabel>Correct Answer</InputLabel>
        <Select value={formData.correct_answer} onChange={handleInputChange('correct_answer')}>
          {formData.choices.map((choice, index) => (
            choice && <MenuItem key={index} value={choice}>{choice}</MenuItem>
          ))}
        </Select>
      </FormControl>
      <TextField
        fullWidth
        label="Explanation (Optional)"
        multiline
        rows={3}
        value={formData.explanation}
        onChange={handleInputChange('explanation')}
        margin="normal"
      />
      <FormControl fullWidth margin="normal" required>
        <InputLabel>Difficulty</InputLabel>
        <Select value={formData.difficulty} onChange={handleInputChange('difficulty')}>
          {difficulties.map(level => (
            <MenuItem key={level} value={level}>{level}</MenuItem>
          ))}
        </Select>
      </FormControl>
    </>
  );

  // UI for bulk upload dialog
  const renderBulkDialog = () => (
    <Dialog open={bulkDialogOpen} onClose={() => setBulkDialogOpen(false)} maxWidth="sm" fullWidth>
      <DialogTitle>Spreadsheet Upload Instructions</DialogTitle>
      <DialogContent>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Please upload a spreadsheet (CSV or Excel) with the following columns (first row as headings):
        </Typography>
        <Box sx={{ mb: 2 }}>
          <ul>
            <li>Question</li>
            <li>Option 1</li>
            <li>Option 2</li>
            <li>Option 3</li>
            <li>Option 4</li>
            <li>Correct Answer</li>
            <li>Explanation</li>
            <li>Difficulty (choose from: Easy, Medium, Hard)</li>
          </ul>
        </Box>
        <Typography variant="body2" sx={{ mb: 2 }}>
          <b>Constraints:</b> All fields are required except Explanation. Correct Answer must match one of the options. Difficulty must be one of: Easy, Medium, Hard.
        </Typography>
        <input
          accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
          style={{ display: 'none' }}
          id="upload-spreadsheet"
          type="file"
          onChange={handleFileUpload}
        />
        <label htmlFor="upload-spreadsheet">
          <StyledButton
            variant="contained"
            component="span"
            disabled={uploadLoading}
            sx={{ mt: 1 }}
          >
            {uploadLoading ? <CircularProgress size={24} /> : 'Upload Spreadsheet'}
          </StyledButton>
        </label>
        {uploadError && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {uploadError}
          </Alert>
        )}
        {uploadSuccess && (
          <Alert severity="success" sx={{ mt: 1 }}>
            {uploadSuccess}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setBulkDialogOpen(false)}>Close</Button>
      </DialogActions>
    </Dialog>
  );

  return (
    <StyledContainer maxWidth="md">
      <StyledPaper elevation={3}>
        <Typography variant="h4" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
          Manual Question Entry
        </Typography>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
          <Tab label="Add a Question" />
          <Tab label="Bulk Add (Spreadsheet)" />
        </Tabs>

        {tab === 0 && (
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
            {renderSubjectSelection()}
            <FormControl fullWidth margin="normal" required>
              <InputLabel>Question Type</InputLabel>
              <Select value={questionType} onChange={e => setQuestionType(e.target.value)}>
                {questionTypes.map(type => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
            </FormControl>
            {/* Only MCQ supported for now */}
            {questionType === 'MCQ' && renderMCQForm()}
            {/* Add more forms for other types as needed */}
            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}
            {success && (
              <Alert severity="success" sx={{ mt: 2 }}>
                Question added successfully!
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
                {loading ? <CircularProgress size={24} /> : 'Add Question'}
              </StyledButton>
            </Box>
          </Box>
        )}

        {tab === 1 && (
          <Box sx={{ mt: 2 }}>
            {renderSubjectSelection()}
            <StyledButton
              variant="contained"
              onClick={() => setBulkDialogOpen(true)}
              sx={{ mb: 2 }}
            >
              Show Spreadsheet Format & Upload
            </StyledButton>
            {renderBulkDialog()}
          </Box>
        )}
      </StyledPaper>
    </StyledContainer>
  );
};

export default ManualQuestionEntry;