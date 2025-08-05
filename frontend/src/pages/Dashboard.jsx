import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import Kids from "../assests/landingpgkids.png";
import { Box, Typography, Paper, Grid, Chip, CircularProgress } from '@mui/material';
import { authorizedFetch } from '../utils/api';

// Animations
const bounce = keyframes`
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-20px);
  }
  60% {
    transform: translateY(-10px);
  }
`;

const pulse = keyframes`
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
`;

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const DashboardContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background-color: #9E122C;
  font-family: "Lilita One", sans-serif;
  overflow-x: hidden;
  position: relative;
`;

const Sidebar = styled.div`
  width: ${props => props.isCollapsed ? '60px' : '250px'};
  background-color: #FCECDF;
  border-right: 3px solid #8B4513;
  padding: 20px;
  display: flex;
  flex-direction: column;
  position: fixed;
  height: 100vh;
  overflow-y: auto;
  z-index: 1000;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  
  @media (max-width: 768px) {
    transform: translateX(${props => props.isCollapsed ? '-100%' : '0'});
    width: 250px;
  }
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  justify-content: ${props => props.isCollapsed ? 'center' : 'space-between'};
  margin-bottom: 30px;
  animation: ${bounce} 2s 1;
  
  h2 {
    color: #9E122C;
    font-size: 1.8rem;
    margin: 0;
    display: ${props => props.isCollapsed ? 'none' : 'block'};
  }
  
  @media (max-width: 768px) {
    h2 {
      font-size: 1.5rem;
    }
  }
  
  @media (max-width: 480px) {
    h2 {
      font-size: 1.2rem;
    }
  }
`;

const ToggleButton = styled.button`
  background-color: #FBCB77;
  color: #9E122C;
  border: 2px solid #8B4513;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: "Lilita One", sans-serif;
  font-size: 1rem;
  
  &:hover {
    background-color: #F99D90;
    color: #FCECDF;
    border-color: #A0522D;
    transform: scale(1.1);
  }
`;

const NavItem = styled.div`
  padding: 15px 20px;
  margin-bottom: 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #8B4513;
  font-weight: bold;
  font-size: 1.1rem;
  border: 2px solid transparent;
  background: transparent;
  
  span {
    display: ${props => props.isCollapsed ? 'none' : 'block'};
    opacity: ${props => props.isCollapsed ? 0 : 1};
    transition: opacity 0.3s ease;
  }
  
  &:hover {
    background: linear-gradient(135deg, #FBCB77 0%, #F99D90 100%);
    color: #9E122C;
    transform: translateX(5px);
  }
  
  &.active {
    background: linear-gradient(135deg, #FBCB77 0%, #F99D90 100%);
    color: #9E122C;
    border: 2px solid #8B4513;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  }
`;

const MainContent = styled.div`
  flex: 1;
  min-height: 100vh;
  padding: 20px 40px;
  margin-left: ${props => props.isCollapsed ? '60px' : '250px'};
  transition: margin-left 0.3s ease;
  background: linear-gradient(135deg, #9E122C 0%, #7a0e22 100%);
  position: relative;
  
  @media (max-width: 768px) {
    margin-left: 0;
    padding: 20px;
  }
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 20px 30px;
  background: rgba(252, 236, 223, 0.95);
  border-radius: 15px;
  border: 3px solid #8B4513;
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.15);
  backdrop-filter: blur(4px);
  animation: ${pulse} 2s 1;
  
  @media (max-width: 768px) {
    flex-direction: row;
    padding: 15px 20px;
    margin-top: 60px;
  }
`;

const WelcomeText = styled.h1`
  color: #9E122C;
  margin: 0;
  font-size: 2rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
  
  @media (max-width: 768px) {
    font-size: 1.5rem;
  }
`;

const SignOutButton = styled.button`
  background: linear-gradient(135deg, #FBCB77 0%, #F99D90 100%);
  color: #9E122C;
  border: none;
  border-radius: 12px;
  padding: 12px 24px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: "Lilita One", sans-serif;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
    background: linear-gradient(135deg, #F99D90 0%, #FBCB77 100%);
  }
  
  &:active {
    transform: translateY(1px);
  }
`;

const DashboardCard = styled.div`
  background: rgba(252, 236, 223, 0.95);
  border-radius: 20px;
  border: 3px solid #8B4513;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.15);
  backdrop-filter: blur(4px);
  animation: ${fadeIn} 0.5s ease-out;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 12px 40px 0 rgba(31, 38, 135, 0.25);
    transition: all 0.3s ease;
  }
`;

const DashboardTitle = styled.h2`
  color: #9E122C;
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 1.5rem;
  
  @media (max-width: 768px) {
    font-size: 1.3rem;
  }
  
  @media (max-width: 480px) {
    font-size: 1.1rem;
  }
`;

const DashboardContent = styled.div`
  color: #8B4513;
  font-size: 1.1rem;
  line-height: 1.6;
  
  ul {
    list-style-type: none;
    padding: 0;
    
    li {
      margin: 15px 0;
      padding-left: 25px;
      position: relative;
      
      &:before {
        content: "•";
        color: #9E122C;
        font-size: 1.5em;
        position: absolute;
        left: 0;
        top: -2px;
      }
    }
  }
  
  p {
    margin-bottom: 20px;
    font-size: 1.2rem;
  }
`;

const Illustration = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 30px 0;
  
  img {
    width: 100%;
    max-width: 400px;
    height: auto;
    object-fit: cover;
    border-radius: 20px;
    box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.15);
    animation: ${bounce} 3s infinite;
    transition: transform 0.3s ease;
    
    &:hover {
      transform: scale(1.05);
    }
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

const MobileToggleButton = styled.button`
  position: fixed;
  top: 20px;
  left: 20px;
  z-index: 20;
  background-color: #FBCB77;
  color: #9E122C;
  border: 2px solid #8B4513;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: "Lilita One", sans-serif;
  font-size: 1.2rem;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  
  &:hover {
    background-color: #F99D90;
    color: #FCECDF;
    border-color: #A0522D;
    transform: scale(1.1);
  }
  
  @media (min-width: 769px) {
    display: none;
  }
`;

const DashboardStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await authorizedFetch('http://127.0.0.1:8000/profile/me/stats');
        const data = await response.json();
        setStats(data);
      } catch (err) {
        setStats(null);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const formatTime = (seconds) => {
    if (!seconds) return "0s";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}h ${m}m ${s}s`;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={120}>
        <CircularProgress />
      </Box>
    );
  }

  if (!stats) return null;

  return (
    <Paper elevation={3} sx={{ p: 3, mb: 4, background: '#FCECDF', borderRadius: 3 }}>
      <Typography variant="h5" sx={{ color: '#9E122C', fontFamily: '"Lilita One", sans-serif', mb: 2 }}>
        Your Quiz Stats
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={3}>
          <Typography variant="h6" sx={{ color: '#8B4513' }}>Tests Taken</Typography>
          <Typography variant="h4" sx={{ color: '#9E122C' }}>{stats.num_tests}</Typography>
        </Grid>
        <Grid item xs={12} md={3}>
          <Typography variant="h6" sx={{ color: '#8B4513' }}>Total Marks</Typography>
          <Typography variant="h4" sx={{ color: '#9E122C' }}>{stats.total_marks}</Typography>
        </Grid>
        <Grid item xs={12} md={3}>
          <Typography variant="h6" sx={{ color: '#8B4513' }}>Average Score</Typography>
          <Typography variant="h4" sx={{ color: '#9E122C' }}>{stats.avg_score}</Typography>
        </Grid>
        <Grid item xs={12} md={3}>
          <Typography variant="h6" sx={{ color: '#8B4513' }}>Total Time</Typography>
          <Typography variant="h4" sx={{ color: '#9E122C' }}>{formatTime(stats.total_time_seconds)}</Typography>
        </Grid>
        <Grid item xs={12}>
          <Typography variant="h6" sx={{ color: '#8B4513', mt: 2 }}>Subjects Attempted</Typography>
          {stats.subjects_attempted && stats.subjects_attempted.length > 0 ? (
            <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {stats.subjects_attempted.map((subj) => (
                <Chip key={subj} label={subj} color="primary" />
              ))}
            </Box>
          ) : (
            <Typography variant="body2" sx={{ color: '#9E122C' }}>No subjects attempted yet.</Typography>
          )}
        </Grid>
      </Grid>
    </Paper>
  );
};

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [activeItem, setActiveItem] = useState("Home");
  const [loading, setLoading] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          console.error("No token found, redirecting to login.");
          navigate("/login");
          return;
        }
    
        const response = await fetch("http://127.0.0.1:8000/auth/user", {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        });
    
        const data = await response.json();
    
        if (!response.ok) throw new Error(`${response.status}: ${data.detail || "Failed to fetch user"}`);
    
        setUser(data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching user:", error);
        navigate("/login");
      }
    };
    fetchUser();
    
    // Handle window resize
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth <= 768) {
        setIsCollapsed(true);
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [navigate]);

  const handleSignOut = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleNavigation = (option) => {
    setActiveItem(option);
    
    // Auto-collapse sidebar on mobile after navigation
    if (isMobile) {
      setIsCollapsed(true);
    }
    
    switch (option) {
      // Student routes
      case "Home":
        navigate("/dashboard");
        break;
      case "Take Quiz":
        navigate("/take-quiz");
        break;
      case "Results":
        navigate("/results");
        break;
      case "Profile":
        navigate("/profile");
        break;
      
      // Test maker routes
      case "Prepare Quiz":
        navigate("/prepare-quiz");
        break;
      case "Question Bank":
        navigate("/question-bank");
        break;
      case "Question Tree":
        navigate("/question-tree");
        break;
      
      // Admin routes
      case "Manage Users":
        navigate("/manage-users");
        break;
      case "Manage Question Bank":
        navigate("/manage-question-bank");
        break;
      case "Admin Profile":
        navigate("/profile");
        break;
      
      default:
        console.error("Unknown navigation option:", option);
    }
  };

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  if (loading) {
    return (
      <DashboardContainer>
        <LoadingSpinner />
      </DashboardContainer>
    );
  }

  if (!user) return null;

  // Show waiting for approval message for test_maker if not approved
  if (user.role === "test_maker" && user.approved === false) {
    return (
      <DashboardContainer>
        <MainContent isCollapsed={false}>
          <Header>
            <WelcomeText>Welcome, {user.name}!</WelcomeText>
            <SignOutButton onClick={() => {
              localStorage.removeItem("token");
              navigate("/login");
            }}>Sign Out</SignOutButton>
          </Header>
          <DashboardCard>
            <DashboardTitle>Waiting for Approval</DashboardTitle>
            <DashboardContent>
              <p>Your account is pending approval by an admin. Please wait for approval before accessing the dashboard.</p>
            </DashboardContent>
          </DashboardCard>
        </MainContent>
      </DashboardContainer>
    );
  }

  // Define dashboards based on role
  const renderDashboard = () => {
    switch (user.role) {
      case "student":
        return (
          <>
            <DashboardCard>
              <DashboardTitle>Student Dashboard</DashboardTitle>
              <DashboardContent>
                <p>Welcome to your student dashboard! Here you can:</p>
                <ul>
                  <li>Take quizzes to test your knowledge</li>
                  <li>View your quiz results and progress</li>
                  <li>Update your profile information</li>
                </ul>
                <Illustration>
                  <img src={Kids} alt="Kids Illustration" />
                </Illustration>
              </DashboardContent>
            </DashboardCard>
            <DashboardStats />
          </>
        );
      case "test_maker":
        return (
          <DashboardCard>
            <DashboardTitle>Test Maker Dashboard</DashboardTitle>
            <DashboardContent>
              <p>Welcome to your test maker dashboard! Here you can:</p>
              <ul>
                <li>Prepare new quizzes for students</li>
                <li>Manage your question bank</li>
                <li>Create question trees for adaptive quizzes</li>
              </ul>
            </DashboardContent>
          </DashboardCard>
        );
      case "admin":
        return (
          <DashboardCard>
            <DashboardTitle>Admin Dashboard</DashboardTitle>
            <DashboardContent>
              <p>Welcome to your admin dashboard! Here you can:</p>
              <ul>
                <li>Manage users and their roles</li>
                <li>Configure system settings</li>
              </ul>
            </DashboardContent>
          </DashboardCard>
        );
      default:
        return (
          <DashboardCard>
            <DashboardTitle>Unauthorized Access</DashboardTitle>
            <DashboardContent>
              <p>You do not have permission to access this dashboard.</p>
            </DashboardContent>
          </DashboardCard>
        );
    }
  };

  return (
    <DashboardContainer>
      {/* Mobile Toggle Button */}
      {isMobile && (
        <MobileToggleButton onClick={toggleSidebar}>
          {isCollapsed ? "☰" : "×"}
        </MobileToggleButton>
      )}
      
      {/* Sidebar */}
      <Sidebar isCollapsed={isCollapsed}>
        <Logo isCollapsed={isCollapsed}>
          <h2>KLPSK</h2>
          {!isMobile && (
            <ToggleButton onClick={toggleSidebar}>
              {isCollapsed ? "→" : "←"}
            </ToggleButton>
          )}
        </Logo>
        
        {user.role === "student" && 
          ["Home", "Take Quiz", "Results", "Profile"].map((text) => (
            <NavItem 
              key={text} 
              onClick={() => handleNavigation(text)}
              className={activeItem === text ? "active" : ""}
              isCollapsed={isCollapsed}
            >
              {isCollapsed ? text.charAt(0) : <span>{text}</span>}
            </NavItem>
          ))
        }
        
        {user.role === "test_maker" && 
          ["Home", "Prepare Quiz", "Question Bank", "Profile", "Question Tree"].map((text) => (
            <NavItem 
              key={text} 
              onClick={() => handleNavigation(text)}
              className={activeItem === text ? "active" : ""}
              isCollapsed={isCollapsed}
            >
              {isCollapsed ? text.charAt(0) : <span>{text}</span>}
            </NavItem>
          ))
        }
        
        {user.role === "admin" && 
          ["Home", "Manage Users", "Admin Profile"].map((text) => (
            <NavItem 
              key={text} 
              onClick={() => handleNavigation(text)}
              className={activeItem === text ? "active" : ""}
              isCollapsed={isCollapsed}
            >
              {isCollapsed ? text.charAt(0) : <span>{text}</span>}
            </NavItem>
          ))
        }
      </Sidebar>

      {/* Main Content */}
      <MainContent isCollapsed={isCollapsed}>
        <Header>
          <WelcomeText>Welcome, {user.name}!</WelcomeText>
          <SignOutButton onClick={handleSignOut}>Sign Out</SignOutButton>
        </Header>
        
        {renderDashboard()}
      </MainContent>
    </DashboardContainer>
  );
};

export default Dashboard;
