import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
	Box,
	Typography,
	CircularProgress,
	Divider,
	Card,
	CardContent,
} from "@mui/material";
import { authorizedFetch } from "../utils/api";
import styled from "styled-components";

const Container = styled.div`
	font-family: "Lilita One", sans-serif;
	color: #fcecdf;
	background-color: #9e122c;
	padding: 20px;
	box-sizing: border-box;
	overflow-x: hidden;
	min-height: 100vh;
`;

const QuizResultContainer = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	max-width: 960px;
	margin: 0 auto;
	padding: 20px;
`;

const QuizResultHeader = styled(Card)`
	width: 100%;
	background-color: #fcecdf !important;
	margin-bottom: 24px;
	border-radius: 16px;
	box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
`;

const QuizMetrics = styled.div`
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
	gap: 16px;
	width: 100%;
	margin: 24px 0;
`;

const MetricCard = styled(Card)`
	background-color: #fcecdf !important;
	padding: 16px;
	text-align: center;
	border-radius: 12px;
	box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
	transition: transform 0.3s ease;

	&:hover {
		transform: translateY(-4px);
	}
`;

const QuestionContainer = styled(Card)`
	width: 100%;
	background-color: #fcecdf !important;
	margin: 16px 0;
	border-radius: 16px;
	box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
`;

const AnswerContainer = styled(Card)`
	width: 100%;
	background-color: #fcecdf !important;
	margin: 16px 0;
	border-radius: 16px;
	padding: 20px;
	box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
`;

const NavigationButton = styled.button`
	padding: 12px 24px;
	border: none;
	border-radius: 8px;
	background-color: #fbcb77;
	color: #9e122c;
	font-size: 16px;
	font-weight: bold;
	cursor: pointer;
	transition: all 0.3s ease;
	font-family: "Lilita One", sans-serif;

	&:hover {
		background-color: #f99d90;
		transform: translateY(-2px);
	}

	&:disabled {
		background-color: rgba(255, 236, 220, 0.35);
		color: #666;
		cursor: not-allowed;
		transform: none;
	}
`;

const ExplanationCard = styled(Card)`
	width: 100%;
	background-color: #fcecdf !important;
	margin: 16px 0;
	padding: 20px;
	border-radius: 16px;
	box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
`;

const AnswerStatus = styled.div`
	padding: 12px;
	border-radius: 8px;
	margin-top: 16px;
	font-weight: bold;
	text-align: center;
	background-color: ${(props) => (props.isCorrect ? "#4CAF50" : "#f44336")};
	color: #fcecdf;
	transition: transform 0.3s ease;

	&:hover {
		transform: translateY(-2px);
	}
`;

const DifficultyBadge = styled.span`
	background-color: ${(props) => {
		// Ensure exact match with database constraints
		switch (props.difficulty) {
			case "Easy":
				return "#4CAF50"; // Green
			case "Medium":
				return "#FF9800"; // Orange
			case "Hard":
				return "#f44336"; // Red
			default:
				return "#757575"; // Gray fallback
		}
	}};
	color: #fcecdf;
	padding: 6px 12px;
	border-radius: 16px;
	font-size: 14px;
	font-weight: bold;
`;

const QuizResult = () => {
	const { attemptId } = useParams();
	const navigate = useNavigate();
	const [result, setResult] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

	useEffect(() => {
		const fetchResult = async () => {
			try {
				const response = await authorizedFetch(
					`http://127.0.0.1:8000/results/${attemptId}`
				);

				if (!response.ok) {
					throw new Error("Failed to fetch result");
				}

				const data = await response.json();
				setResult(data);
				console.log("Fetched result:", data);
			} catch (err) {
				console.error("Error fetching result:", err);
				setError(err.message);
			} finally {
				setLoading(false);
			}
		};

		fetchResult();
	}, [attemptId]);

	const handleNext = () => {
		if (currentQuestionIndex < result.questions.length - 1) {
			setCurrentQuestionIndex((prev) => prev + 1);
		}
	};

	const handlePrevious = () => {
		if (currentQuestionIndex > 0) {
			setCurrentQuestionIndex((prev) => prev - 1);
		}
	};

	const handleRetry = () => {
		switch (result.quiz_type) {
			case "normal":
				navigate("/normal-quiz", {
					state: {
						subject_id: result.subject_id,
						subject_name: result.subject,
						difficulty: result.difficulty,
					},
				});
				break;
			case "adaptive":
				navigate("/adaptive-quiz", {
					state: { 
						id: result.subject_id,
						name: result.subject
					},
				});
				break;
			case "preset":
				navigate(`/take-quiz/${result.quiz_id}`);
				break;
		}
	};

	const getQuizTypeDisplay = (type) => {
		switch (type) {
			case "normal":
				return "Normal Quiz";
			case "adaptive":
				return "Adaptive Quiz";
			case "preset":
				return "Preset Quiz";
			default:
				return type;
		}
	};

	const formatDuration = (duration) => {
		if (!duration) return "N/A";
		return duration;
	};

	if (loading) {
		return (
			<Container>
				<Box
					display="flex"
					flexDirection="column"
					alignItems="center"
					justifyContent="center"
					minHeight="80vh"
				>
					<CircularProgress size={60} sx={{ color: "#FCECDF" }} />
					<Typography variant="h6" sx={{ mt: 2, color: "#FCECDF" }}>
						Loading Results...
					</Typography>
				</Box>
			</Container>
		);
	}

	if (error || !result) {
		return (
			<Container>
				<Box
					display="flex"
					flexDirection="column"
					alignItems="center"
					justifyContent="center"
					minHeight="80vh"
				>
					<Typography variant="h6" color="error" align="center">
						 ❌ {error || "Could not load result. Please try again later."}
					</Typography>
					<NavigationButton
						onClick={() => navigate("/dashboard")}
						style={{ marginTop: "20px" }}
					>
						Back to Dashboard
					</NavigationButton>
				</Box>
			</Container>
		);
	}

	const currentQuestionData = result.questions[currentQuestionIndex];
	const questionId = currentQuestionData?.question_id;
	const markedAnswer = result.correct_answers_map?.[questionId]?.marked;
	console.log("Current Question Data:", currentQuestionData);

	return (
		<Container>
			<QuizResultContainer>
				<QuizResultHeader>
					<CardContent>
						<Typography
							variant="h4"
							gutterBottom
							align="center"
							sx={{ color: "#9E122C", fontFamily: '"Lilita One", sans-serif' }}
						>
							 🎉 Quiz Result: {getQuizTypeDisplay(result.quiz_type)}
							{result.quiz_type === 'preset' && result.quiz_name && (
								<Typography
									variant="h5"
									align="center"
									sx={{ color: "#9E122C", mt: 1, fontFamily: '"Lilita One", sans-serif' }}
								>
									{result.quiz_name}
								</Typography>
							)}
						</Typography>
						<Typography
							variant="h6"
							align="center"
							sx={{ color: "#9E122C", mb: 2 }}
						>
							Subject: {result.subject}
						</Typography>
					</CardContent>
				</QuizResultHeader>

				<QuizMetrics>
					<MetricCard>
						<CardContent>
							<Typography variant="h6" sx={{ color: "#9E122C" }}>
								Score
							</Typography>
							<Typography variant="h4" sx={{ color: "#9E122C" }}>
								{result.marks_scored}/{result.total_marks}
							</Typography>
							<Typography variant="body2" sx={{ color: "#9E122C" }}>
								{((result.marks_scored / result.total_marks) * 100).toFixed(1)}%
							</Typography>
						</CardContent>
					</MetricCard>

					<MetricCard>
						<CardContent>
							<Typography variant="h6" sx={{ color: "#9E122C" }}>
								Questions
							</Typography>
							<Typography variant="h4" sx={{ color: "#9E122C" }}>
								{result.correct_answers}/{result.total_questions}
							</Typography>
							<Typography variant="body2" sx={{ color: "#9E122C" }}>
								correct answers
							</Typography>
						</CardContent>
					</MetricCard>

					<MetricCard>
						<CardContent>
							<Typography variant="h6" sx={{ color: "#9E122C" }}>
								Time Taken
							</Typography>
							<Typography variant="h4" sx={{ color: "#9E122C" }}>
								{formatDuration(result.duration)}
							</Typography>
						</CardContent>
					</MetricCard>
				</QuizMetrics>

				<Divider sx={{ width: "100%", mb: 3 }} />

				<QuestionContainer>
					<CardContent>
						<Box
							display="flex"
							justifyContent="space-between"
							alignItems="center"
							mb={2}
						>
							<Typography variant="h6" sx={{ color: "#9E122C" }}>
								Question {currentQuestionIndex + 1} of {result.total_questions}
							</Typography>
							{currentQuestionData.question_stats && (
								<DifficultyBadge
									difficulty={currentQuestionData.question_stats.difficulty}
								>
									{currentQuestionData.question_stats.difficulty}
								</DifficultyBadge>
							)}
						</Box>
						<Typography
							variant="body1"
							sx={{ color: "#9E122C", fontSize: "1.1rem", mb: 2 }}
						>
							{currentQuestionData.question}
						</Typography>
					</CardContent>
				</QuestionContainer>

				<AnswerContainer>
					<Typography variant="body1" sx={{ color: "#9E122C", mb: 2 }}>
						<strong>Your Answer:</strong> {markedAnswer || "Not answered"}
					</Typography>
					<Typography variant="body1" sx={{ color: "#9E122C", mb: 2 }}>
						<strong>Correct Answer:</strong>{" "}
						{currentQuestionData.correct_answer}
					</Typography>
					<Typography variant="body1" sx={{ color: "#9E122C", mb: 2 }}>
						<strong>Time Spent:</strong> {result.question_durations[questionId]}{" "}
						seconds
					</Typography>
					<AnswerStatus
						isCorrect={markedAnswer === currentQuestionData.correct_answer}
					>
						{markedAnswer === currentQuestionData.correct_answer
							? "✅ Correct!"
							: "❌ Incorrect"}
					</AnswerStatus>
				</AnswerContainer>

				<ExplanationCard>
					<CardContent>
						<Typography variant="h6" sx={{ color: "#9E122C", mb: 2 }}>
							Explanation
						</Typography>
						<Typography variant="body1" sx={{ color: "#9E122C" }}>
							{currentQuestionData.explanation}
						</Typography>
					</CardContent>
				</ExplanationCard>
				<Box mt={4} display="flex" justifyContent="space-between" width="100%">
					<NavigationButton
						onClick={handlePrevious}
						disabled={currentQuestionIndex === 0}
					>
						⬅ Previous
					</NavigationButton>
					<NavigationButton
						onClick={handleNext}
						disabled={currentQuestionIndex === result.questions.length - 1}
					>
						Next ➡
					</NavigationButton>
				</Box>
				<Box mt={4} display="flex" justifyContent="space-between" width="100%">
					<NavigationButton onClick={() => navigate("/dashboard")}>
						Back to Dashboard
					</NavigationButton>
				</Box>
			</QuizResultContainer>
		</Container>
	);
};

export default QuizResult;
