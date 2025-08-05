import React from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Grid,
  Paper,
  Box,
} from '@mui/material';
import styled from 'styled-components';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CreateIcon from '@mui/icons-material/Create';
import LanguageIcon from '@mui/icons-material/Language';
import { useNavigate } from 'react-router-dom';

// Styled Components
const StyledContainer = styled(Container)`
  padding: 20px;
  min-height: 100vh;
  background-color: #9E122C;
  font-family: "Lilita One", sans-serif;
`;

const StyledPaper = styled(Paper)`
  padding: 24px;
  background-color: #9E122C;
  border-radius: 12px;
  min-height: 80vh;
`;

const OptionCard = styled(Card)`
  height: 100%;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s, box-shadow 0.3s;
  border-radius: 12px;
  overflow: hidden;
  background-color: #FCECDF;
  border: 3px solid #8B4513;
  
  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 20px rgba(0,0,0,0.2);
  }
`;

const QuestionBank = () => {
  const navigate = useNavigate();

  const handleOptionSelect = (option) => {
    switch(option) {
      case 'ai':
        navigate('/question-bank/ai');
        break;
      case 'manual':
        navigate('/question-bank/manual');
        break;
      case 'web':
        navigate('/question-bank/web');
        break;
      default:
        break;
    }
  };

  return (
    <StyledContainer maxWidth="lg">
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
          Choose Question Addition Method
        </Typography>

        <Grid container spacing={4} justifyContent="center">
          {/* AI-Generated Questions */}
          <Grid item xs={12} md={4}>
            <OptionCard>
              <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 4 }}>
                <AutoFixHighIcon sx={{ fontSize: 80, color: '#9E122C', mb: 2 }} />
                <Typography variant="h4" component="h2" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
                  AI Generator
                </Typography>
                <Typography variant="body1" sx={{ color: '#9E122C', mb: 3, fontSize: '1.1rem' }}>
                  Let AI help you create engaging educational questions instantly. Perfect for quick question generation!
                </Typography>
              </CardContent>
              <CardActions sx={{ justifyContent: 'center', p: 3, backgroundColor: '#fff5' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => handleOptionSelect('ai')}
                  startIcon={<AutoFixHighIcon />}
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
                  Use AI Generator
                </Button>
              </CardActions>
            </OptionCard>
          </Grid>

          {/* Manual Question Creation */}
          <Grid item xs={12} md={4}>
            <OptionCard>
              <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 4 }}>
                <CreateIcon sx={{ fontSize: 80, color: '#9E122C', mb: 2 }} />
                <Typography variant="h4" component="h2" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
                  Manual Entry
                </Typography>
                <Typography variant="body1" sx={{ color: '#9E122C', mb: 3, fontSize: '1.1rem' }}>
                  Create your own custom questions with complete control over content and format.
                </Typography>
              </CardContent>
              <CardActions sx={{ justifyContent: 'center', p: 3, backgroundColor: '#fff5' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => handleOptionSelect('manual')}
                  startIcon={<CreateIcon />}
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
                  Create Manually
                </Button>
              </CardActions>
            </OptionCard>
          </Grid>

          {/* Web Scraper */}
          <Grid item xs={12} md={4}>
            <OptionCard>
              <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 4 }}>
                <LanguageIcon sx={{ fontSize: 80, color: '#9E122C', mb: 2 }} />
                <Typography variant="h4" component="h2" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
                  Web Scraper
                </Typography>
                <Typography variant="body1" sx={{ color: '#9E122C', mb: 3, fontSize: '1.1rem' }}>
                  Import questions from educational websites and resources automatically.
                </Typography>
              </CardContent>
              <CardActions sx={{ justifyContent: 'center', p: 3, backgroundColor: '#fff5' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => handleOptionSelect('web')}
                  startIcon={<LanguageIcon />}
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
                  Use Web Scraper
                </Button>
              </CardActions>
            </OptionCard>
          </Grid>
        </Grid>
      </StyledPaper>
    </StyledContainer>
  );
};

export default QuestionBank;