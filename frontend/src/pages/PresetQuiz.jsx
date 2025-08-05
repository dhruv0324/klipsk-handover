import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { authorizedFetch } from '../utils/api';

const Container = styled.div`
  padding: 20px;
  min-height: 100vh;
  background-color: #9E122C;
  font-family: "Lilita One", sans-serif;
`;

const Title = styled.h1`
  color: #FCECDF;
  text-align: center;
  margin-bottom: 30px;
`;

const QuizTable = styled.div`
  background-color: #FCECDF;
  border-radius: 12px;
  border: 3px solid #8B4513;
  padding: 20px;
  margin: 20px auto;
  max-width: 1000px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
`;

const Th = styled.th`
  padding: 12px;
  text-align: left;
  border-bottom: 2px solid #8B4513;
  color: #9E122C;
`;

const Td = styled.td`
  padding: 12px;
  border-bottom: 1px solid #8B4513;
  color: #9E122C;
`;

const TakeQuizButton = styled.button`
  background-color: #FBCB77;
  color: #9E122C;
  border: 2px solid #8B4513;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-family: "Lilita One", sans-serif;
  transition: all 0.3s ease;

  &:hover {
    background-color: #F99D90;
    color: #FCECDF;
    transform: translateY(-2px);
  }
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
  color: #FCECDF;
  text-align: center;
  padding: 20px;
  background-color: rgba(255, 0, 0, 0.2);
  border-radius: 8px;
  margin: 20px auto;
  max-width: 600px;
`;

const PresetQuiz = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const response = await authorizedFetch('http://127.0.0.1:8000/preset_quiz/all');
        if (!response.ok) {
          throw new Error('Failed to fetch preset quizzes');
        }
        const data = await response.json();
        // Store both subject_id and subject name
        const processedQuizzes = data.map(quiz => ({
          ...quiz,
          subject_id: quiz.subject_id || null,  // Ensure subject_id is available
          subject: quiz.subject || 'Unknown Subject'  // Fallback for subject name
        }));
        setQuizzes(processedQuizzes);
        console.log('Processed quizzes:', processedQuizzes);
      } catch (err) {
        console.error('Error fetching quizzes:', err);
        setError('Failed to load preset quizzes. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, []);

  const handleTakeQuiz = (quiz) => {
    // Pass both subject_id and subject name to the quiz page
    navigate(`/take-quiz/${quiz.quiz_id}`, {
      state: {
        subject_id: quiz.subject_id,
        subject_name: quiz.subject
      }
    });
  };

  if (loading) {
    return (
      <Container>
        <Title>Preset Quizzes</Title>
        <div style={{ textAlign: 'center' }}>
          <LoadingSpinner />
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <Title>Preset Quizzes</Title>
        <ErrorMessage>{error}</ErrorMessage>
      </Container>
    );
  }

  return (
    <Container>
      <Title>Preset Quizzes</Title>
      <QuizTable>
        <Table>
          <thead>
            <tr>
              <Th>Quiz Name</Th>
              <Th>Subject</Th>
              <Th>Difficulty</Th>
              <Th>Total Questions</Th>
              <Th>Created At</Th>
              <Th>Action</Th>
            </tr>
          </thead>
          <tbody>
            {quizzes.map((quiz) => (
              <tr key={quiz.quiz_id}>
                <Td>{quiz.quiz_name}</Td>
                <Td>{quiz.subject}</Td>
                <Td>{quiz.difficulty}</Td>
                <Td>{quiz.total_questions}</Td>
                <Td>{new Date(quiz.created_at).toLocaleDateString()}</Td>
                <Td>
                  <TakeQuizButton onClick={() => handleTakeQuiz(quiz)}>
                    Take Quiz
                  </TakeQuizButton>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </QuizTable>
    </Container>
  );
};

export default PresetQuiz;
