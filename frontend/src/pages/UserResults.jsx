import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { authorizedFetch } from '../utils/api';

const ResultsContainer = styled.div`
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
`;

const ResultsHeader = styled.h1`
  color: #9E122C;
  text-align: center;
  margin-bottom: 30px;
  font-family: "Lilita One", sans-serif;
`;

const ResultsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 20px;
`;

const ResultCard = styled.div`
  background-color: #FCECDF;
  border-radius: 12px;
  border: 3px solid #8B4513;
  padding: 20px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-5px);
  }
`;

const ResultTitle = styled.h2`
  color: #9E122C;
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 1.2rem;
`;

const ResultInfo = styled.div`
  color: #8B4513;
  margin-bottom: 10px;
  font-size: 0.9rem;
`;

const ScoreBadge = styled.div`
  background-color: ${props => props.score >= 70 ? '#4CAF50' : props.score >= 50 ? '#FFC107' : '#F44336'};
  color: white;
  padding: 5px 10px;
  border-radius: 15px;
  display: inline-block;
  margin-top: 10px;
  font-weight: bold;
`;

const LoadingSpinner = styled.div`
  display: inline-block;
  width: 30px;
  height: 30px;
  border: 4px solid rgba(251, 203, 119, 0.3);
  border-radius: 50%;
  border-top-color: #FBCB77;
  animation: spin 1s ease-in-out infinite;
  margin: 20px auto;
  
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

const ErrorMessage = styled.div`
  color: #9E122C;
  text-align: center;
  padding: 20px;
  background-color: #FCECDF;
  border-radius: 8px;
  margin: 20px 0;
`;

const Button = styled.button`
  padding: 10px 20px;
  border: 2px solid #9E122C;
  border-radius: 8px;
  background-color: transparent;
  color: #9E122C;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s ease, color 0.3s ease;

  &:hover {
    background-color: #FBCB77;
    color: #7a0e22;
    border-color: #7a0e22;
  }

  margin-bottom: 20px;
`;

const UserResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await authorizedFetch('http://127.0.0.1:8000/results/user');
        const data = await response.json();
        setResults(data);
      } catch (err) {
        console.error('Error fetching results:', err);
        setError('Failed to load quiz results. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (duration) => {
    if (!duration) return 'N/A';
    // Assuming duration is in the format "HH:MM:SS"
    const [hours, minutes, seconds] = duration.split(':');
    return `${hours}h ${minutes}m ${seconds}s`;
  };

  const handleResultClick = (attemptId) => {
    navigate(`/quiz/result/${attemptId}`);
  };

  if (loading) {
    return (
      <ResultsContainer>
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
        <LoadingSpinner />
      </ResultsContainer>
    );
  }

  if (error) {
    return (
      <ResultsContainer>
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
        <ErrorMessage>{error}</ErrorMessage>
      </ResultsContainer>
    );
  }

  return (
    <ResultsContainer>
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
      <ResultsHeader>Your Quiz Results</ResultsHeader>
      {results.length === 0 ? (
        <ErrorMessage>No quiz results found. Take a quiz to see your results here!</ErrorMessage>
      ) : (
        <ResultsGrid>
          {results.map((result) => (
            <ResultCard 
              key={result.attempt_id} 
              onClick={() => handleResultClick(result.attempt_id)}
            >
              <ResultTitle>
                {result.quiz_type === 'adaptive' 
                  ? 'Adaptive Quiz' 
                  : result.quiz_type === 'preset' && result.quiz_name 
                    ? result.quiz_name 
                    : 'Normal Quiz'} - {result.subject || 'Unknown Subject'}
              </ResultTitle>
              <ResultInfo>
                <strong>Difficulty:</strong> {result.difficulty}
              </ResultInfo>
              <ResultInfo>
                <strong>Questions:</strong> {result.correct_answers}/{result.total_questions} correct
              </ResultInfo>
              <ResultInfo>
                <strong>Score:</strong> {result.marks_scored}/{result.total_marks} marks
              </ResultInfo>
              <ResultInfo>
                <strong>Completed:</strong> {formatDate(result.completed_at)}
              </ResultInfo>
              <ResultInfo>
                <strong>Duration:</strong> {formatDuration(result.duration)}
              </ResultInfo>
              <ScoreBadge score={result.percentage}>
                {result.percentage.toFixed(1)}%
              </ScoreBadge>
            </ResultCard>
          ))}
        </ResultsGrid>
      )}
    </ResultsContainer>
  );
};

export default UserResults;