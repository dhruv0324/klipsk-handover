import React, { useState, useEffect } from 'react';
import {
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Grid,
  Container,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import QuizIcon from '@mui/icons-material/Quiz';
import AutoGraphIcon from '@mui/icons-material/AutoGraph';
import SearchIcon from '@mui/icons-material/Search';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { authorizedFetch } from '../utils/api';
import { styled } from '@mui/material/styles';

// Remove the hardcoded subjects array since we'll fetch from API
const difficulties = ['Easy', 'Medium', 'Hard'];

// Add styled components for subject tree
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

// Custom styles
const cardStyles = {
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  transition: 'transform 0.3s, box-shadow 0.3s',
  borderRadius: 3,
  overflow: 'hidden',
  backgroundColor: '#FCECDF',
  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: '0 12px 20px rgba(0,0,0,0.2)'
  }
};

const QuizType = () => {
  const navigate = useNavigate();
  const [adaptiveOpen, setAdaptiveOpen] = useState(false);
  const [presetOpen, setPresetOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null); // {id, name}
  const [subjectTree, setSubjectTree] = useState([]);
  const [expandedNodes, setExpandedNodes] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSubjectTree = async () => {
      try {
        const response = await authorizedFetch('http://127.0.0.1:8000/question_tree/subjects/tree');
        if (!response.ok) throw new Error('Failed to fetch subject tree');
        const data = await response.json();
        setSubjectTree(data.tree || []);
      } catch (err) {
        setError('Failed to load subjects.');
      }
    };
    fetchSubjectTree();
  }, []);

  const handleQuizSelection = (type) => {
    if (type === 'adaptive') {
      setAdaptiveOpen(true);
    } else if (type === 'normal') {
      navigate('/normal-quiz');
    } else {
      setPresetOpen(true);
    }
  };

  const handleStartAdaptiveQuiz = () => {
    if (!selectedSubject) return;
    setAdaptiveOpen(false);
    navigate('/adaptive-quiz', { state: { subject: selectedSubject } });
  };

  const handlePresetQuiz = () => {
    setPresetOpen(false);
    navigate('/preset-quiz');
  };

  const handleExpandToggle = (id) => {
    setExpandedNodes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Recursively render subject tree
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

  const dialogStyle = {
    '& .MuiDialog-paper': {
      backgroundColor: '#FCECDF',
      borderRadius: 3,
      padding: 2
    }
  };

  const formControlStyle = {
    mt: 2,
    '& .MuiOutlinedInput-root': {
      backgroundColor: '#fff'
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 6, mb: 6 }}>
      {/* Back to Dashboard Button */}
      <Button
        variant="outlined"
        onClick={() => navigate('/dashboard')}
        sx={{
          mb: 2,
          color: '#9E122C',
          borderColor: '#9E122C',
          fontWeight: 'bold',
          '&:hover': {
            backgroundColor: '#FBCB77',
            borderColor: '#7a0e22',
            color: '#7a0e22'
          }
        }}
      >
        Back to Dashboard
      </Button>
      <Paper 
        elevation={3} 
        sx={{ 
          p: 4, 
          borderRadius: 3,
          backgroundColor: '#9E122C',
          minHeight: '80vh',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <Typography 
          variant="h3" 
          component="h1" 
          gutterBottom 
          align="center" 
          sx={{ 
            mb: 6,
            color: '#FBCB77',
            fontFamily: '"Lilita One", sans-serif',
            textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
          }}
        >
          Choose Your Quiz Adventure
        </Typography>

        <Grid container spacing={4} justifyContent="center" sx={{ flexGrow: 1 }}>
          {/* Adaptive Quiz Option */}
          <Grid item xs={12} md={4}>
            <Card sx={cardStyles}>
              <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 4 }}>
                <AutoGraphIcon sx={{ fontSize: 80, color: '#9E122C', mb: 2 }} />
                <Typography variant="h4" component="h2" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
                  Adaptive Quiz
                </Typography>
                <Typography variant="body1" sx={{ color: '#9E122C', mb: 3, fontSize: '1.1rem' }}>
                  Experience a dynamic quiz that adapts to your knowledge level. Questions get harder or easier based on your performance!
                </Typography>
              </CardContent>
              <CardActions sx={{ justifyContent: 'center', p: 3, backgroundColor: '#fff5' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => handleQuizSelection('adaptive')}
                  startIcon={<AutoGraphIcon />}
                  sx={{
                    backgroundColor: '#9E122C',
                    '&:hover': {
                      backgroundColor: '#7a0e22',
                      transform: 'scale(1.05)'
                    },
                    transition: 'all 0.3s',
                    px: 4,
                    py: 1.5
                  }}
                >
                  Start Adaptive Quiz
                </Button>
              </CardActions>
            </Card>
          </Grid>

          {/* Normal Quiz Option */}
          <Grid item xs={12} md={4}>
            <Card sx={cardStyles}>
              <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 4 }}>
                <QuizIcon sx={{ fontSize: 80, color: '#9E122C', mb: 2 }} />
                <Typography variant="h4" component="h2" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
                  Normal Quiz
                </Typography>
                <Typography variant="body1" sx={{ color: '#9E122C', mb: 3, fontSize: '1.1rem' }}>
                  Take a traditional quiz with questions of your chosen difficulty level. Perfect for focused practice!
                </Typography>
              </CardContent>
              <CardActions sx={{ justifyContent: 'center', p: 3, backgroundColor: '#fff5' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => handleQuizSelection('normal')}
                  startIcon={<QuizIcon />}
                  sx={{
                    backgroundColor: '#9E122C',
                    '&:hover': {
                      backgroundColor: '#7a0e22',
                      transform: 'scale(1.05)'
                    },
                    transition: 'all 0.3s',
                    px: 4,
                    py: 1.5
                  }}
                >
                  Start Normal Quiz
                </Button>
              </CardActions>
            </Card>
          </Grid>

          {/* Preset Quiz Option */}
          <Grid item xs={12} md={4}>
            <Card sx={cardStyles}>
              <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 4 }}>
                <SearchIcon sx={{ fontSize: 80, color: '#9E122C', mb: 2 }} />
                <Typography variant="h4" component="h2" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
                  Preset Quizzes
                </Typography>
                <Typography variant="body1" sx={{ color: '#9E122C', mb: 3, fontSize: '1.1rem' }}>
                  Access specially curated quizzes designed by your teachers. Find the perfect quiz for your learning goals!
                </Typography>
              </CardContent>
              <CardActions sx={{ justifyContent: 'center', p: 3, backgroundColor: '#fff5' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handlePresetQuiz}
                  startIcon={<SearchIcon />}
                  sx={{
                    backgroundColor: '#9E122C',
                    '&:hover': {
                      backgroundColor: '#7a0e22',
                      transform: 'scale(1.05)'
                    },
                    transition: 'all 0.3s',
                    px: 4,
                    py: 1.5
                  }}
                >
                  Browse Preset Quizzes
                </Button>
              </CardActions>
            </Card>
          </Grid>
        </Grid>
      </Paper>

      {/* Adaptive Dialog */}
      <Dialog 
        open={adaptiveOpen} 
        onClose={() => setAdaptiveOpen(false)} 
        fullWidth 
        maxWidth="sm"
        sx={dialogStyle}
      >
        <DialogTitle sx={{ 
          textAlign: 'center', 
          color: '#9E122C',
          fontFamily: '"Lilita One", sans-serif',
          fontSize: '2rem'
        }}>
          Select Your Subject
        </DialogTitle>
        <DialogContent>
          {error ? (
            <Typography color="error" sx={{ mt: 2 }}>{error}</Typography>
          ) : (
            <SubjectTreePanel elevation={0}>
              {subjectTree.length === 0 ? (
                <Typography variant="body2" sx={{ color: '#9E122C', opacity: 0.7 }}>
                  No subjects available.
                </Typography>
              ) : (
                renderSubjectTree(subjectTree)
              )}
            </SubjectTreePanel>
          )}
          {selectedSubject && (
            <Typography variant="body2" sx={{ color: '#8B4513', mt: 2 }}>
              Selected: {selectedSubject.name}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button 
            onClick={() => {
              setAdaptiveOpen(false);
              setSelectedSubject(null);
            }}
            sx={{ color: '#9E122C' }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleStartAdaptiveQuiz}
            variant="contained"
            disabled={!selectedSubject}
            sx={{
              backgroundColor: '#9E122C',
              '&:hover': {
                backgroundColor: '#7a0e22'
              }
            }}
          >
            Start Quiz
          </Button>
        </DialogActions>
      </Dialog>

      {/* Preset Quiz Dialog */}
      <Dialog 
        open={presetOpen}
        onClose={() => setPresetOpen(false)} 
        fullWidth 
        maxWidth="sm"
        sx={dialogStyle}
      >
        <DialogTitle sx={{ 
          textAlign: 'center', 
          color: '#9E122C',
          fontFamily: '"Lilita One", sans-serif',
          fontSize: '2rem'
        }}>
          Browse Preset Quizzes
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ color: '#9E122C', textAlign: 'center', mt: 2 }}>
            Choose from a selection of carefully designed quizzes created by your teachers.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button 
            onClick={() => setPresetOpen(false)}
            sx={{ color: '#9E122C' }}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePresetQuiz}
            variant="contained"
            sx={{
              backgroundColor: '#9E122C',
              '&:hover': {
                backgroundColor: '#7a0e22'
              }
            }}
          >
            Browse Quizzes
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default QuizType;
