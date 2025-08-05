import React from "react";
import styled, { keyframes } from "styled-components";
import Kids from "../assests/landingpgkids.png";
import { useNavigate } from "react-router-dom";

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

const Home = () => {

    const navigate = useNavigate();
  return (
    <Container>
        <TitleWrapper>
          <Title>KLPSK</Title>
        </TitleWrapper>

      <Content>
        <CenterContent>
                <Illustration>
                <img 
                    src={Kids} 
                    alt="Kids Illustration" 
                    style={{ width: '100%', maxWidth: '450px', height: 'auto', objectFit: 'cover', marginTop: '50px'}} 
                />
                </Illustration>

            <LoginButton onClick={() => navigate("/login")}>LOG IN</LoginButton>
        </CenterContent>

        
        <SignupText>
          don't have an account?  
          <span onClick={() => navigate("/signup")}> SIGNUP</span>
        </SignupText>
      </Content>

      <InfoWrapper>
          <InfoBox>
            <p>Brainpower meets fun — are you ready?</p>
          </InfoBox>
        </InfoWrapper>

    </Container>
  );
};

export default Home;

// Styling

const Container = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  width: 100%;
  background-color: #9E122C;
  font-family: "Lilita One", sans-serif;
  padding: 20px;
  box-sizing: border-box;
  overflow-x: hidden;

  @media (max-width: 768px) {
    background-color: #9E122C;
    padding: 10px;
  }

  @media (max-width: 480px) {
    background-color: #9E122C;
    padding: 5px;
  }
`;

const Content = styled.div`
  width: 100%;
  max-width: 1200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #FCECDF;
  position: relative;
  margin-top: 20px;

  @media (max-width: 768px) {
    width: 90%;
  }
`;

// Align title to the left
const TitleWrapper = styled.div`
  width: 100%;
  display: flex;
  justify-content: flex-start;
  padding: 0 20px;
`;

const Title = styled.h1`
  font-size: 6rem;
  font-weight: 400;
  font-family: "Lilita One"; /* Apply Lilita One font */
  margin-left: 0;
  margin-bottom: 50px;
  padding: 20px;
  color: #FCECDF;
  animation: ${bounce} 2s 1;

  @media (max-width: 768px) {
    font-size: 3.5rem;
    margin-left: 0;
    margin-bottom: 30px;
    padding: 10px;
  }
  
  @media (max-width: 480px) {
    font-size: 2.5rem;
    margin-left: 0;
    margin-bottom: 20px;
    padding: 5px;
  }
`;

// Center content (Subtitle, Image, Login Button)
const CenterContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  width: 100%;
`;

const Illustration = styled.div`
  width: 100%;
  display: flex;
  justify-content: center;
  
  img {
    width: 100%;
    max-width: 350px;
    height: auto;
    object-fit: cover;
    animation: ${bounce} 3s 1;
  }
`;

// Align InfoBox to the right
const InfoWrapper = styled.div`
  width: 100%;
  display: flex;
  justify-content: flex-end;
  margin-top: 30px;
  
  @media (max-width: 768px) {
    justify-content: center;
  }
`;

const InfoBox = styled.div`
  background-color: #FCECDF;
  padding: 20px;
  margin-right: 0;
  margin-top: 0;
  margin-left: 0;
  max-width: 60%;
  border-radius: 2px;
  color: #9E122C;
  font-weight: bold;
  border: 3px solid #8B4513;
  animation: ${pulse} 2s 1;
  
  @media (max-width: 768px) {
    max-width: 80%;
    margin-right: 0;
    border: 2px solid #8B4513;
  }
  
  @media (max-width: 480px) {
    max-width: 90%;
    padding: 15px;
    border: 1px solid #8B4513;
  }
`;

const LoginButton = styled.button`
  background-color: #FBCB77;
  color: #9E122C;
  padding: 15px;
  border-radius: 8px;
  width: 100%;
  max-width: 363px;
  height: 95px;
  border: 3px solid #8B4513;
  font-family: "Lilita One"; /* Apply Lilita One font */
  font-weight: bold;
  font-size: 1.5rem;
  cursor: pointer;
  margin-top: 30px;
  animation: ${pulse} 2s 1;
  
  &:hover {
    background-color: #F99D90;
    color: #FCECDF;
    border-color: #A0522D;
  }
  
  @media (max-width: 768px) {
    max-width: 300px;
    height: 80px;
    font-size: 1.3rem;
    border: 2px solid #8B4513;
  }
  
  @media (max-width: 480px) {
    max-width: 250px;
    height: 70px;
    font-size: 1.2rem;
    border: 1px solid #8B4513;
  }
`;

const SignupText = styled.p`
  font-size: 1rem;
  color: #FCECDF;
  margin: 20px 0;
  display: flex;
  align-items: center;
  gap: 5px;
  
  span {
    font-weight: bold;
    cursor: pointer;
    color: #ffcc5c;
    text-decoration: underline;
    
    &:hover {
      color:rgb(250, 53, 66);
      font-weight: bold;
      text-decoration: none;
    }
  }
  
  @media (max-width: 480px) {
    font-size: 0.9rem;
  }
`;

