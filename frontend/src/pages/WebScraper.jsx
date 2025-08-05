import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Alert,
  CircularProgress,
  TextField,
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

const StyledTextField = styled(TextField)`
  width: 100%;
  margin-bottom: 20px;
  & .MuiOutlinedInput-root {
    background-color: white;
    &:hover fieldset {
      border-color: #9E122C;
    }
  }
  & .MuiOutlinedInput-notchedOutline {
    border-color: #8B4513;
  }
`;

const WebScraper = () => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleUrlChange = (event) => {
    setUrl(event.target.value);
    setError(null);
    setSuccess(false);
  };

  const handleScrape = async () => {
    if (!url) {
      setError('Please enter a URL');
      return;
    }

    // Basic URL validation
    try {
      new URL(url);
    } catch (e) {
      setError('Please enter a valid URL');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      const response = await authorizedFetch(
        'http://127.0.0.1:8000/scraper/scrape-url',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ url }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to scrape URL');
      }

      // Check if response is empty
      const blob = await response.blob();
      if (blob.size === 0) {
        setError('No questions could be extracted from this URL. Please try a different page.');
        return;
      }
      
      // Create a download link
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', 'scraped_questions.xlsx');
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Failed to scrape URL');
    } finally {
      setLoading(false);
    }
  };

  return (
    <StyledContainer maxWidth="lg">
      <StyledPaper elevation={3}>
        <Typography variant="h4" gutterBottom sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif' }}>
          Web Scraper
        </Typography>

        <Box sx={{ mt: 3 }}>
          <Typography variant="body1" gutterBottom>
            Enter the URL of a quiz website to scrape questions. The tool will attempt to extract questions and answers,
            and provide them in an Excel file. For best results, use pages that contain clear questions and answers.
          </Typography>

          <StyledTextField
            label="Quiz Website URL"
            variant="outlined"
            value={url}
            onChange={handleUrlChange}
            placeholder="https://example.com/quiz"
            disabled={loading}
            error={!!error}
            helperText={error}
          />

          <StyledButton
            variant="contained"
            onClick={handleScrape}
            disabled={loading || !url}
            fullWidth
          >
            {loading ? <CircularProgress size={24} /> : 'Start Scraping'}
          </StyledButton>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        {success && !error && (
          <Alert severity="success" sx={{ mt: 2 }}>
            Questions scraped successfully! The Excel file has been downloaded.
          </Alert>
        )}
      </StyledPaper>
    </StyledContainer>
  );
};

export default WebScraper;