import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import Kids from "../assests/landingpgkids.png";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from "@mui/material";
import { createClient } from "@supabase/supabase-js";

// Supabase configuration
const supabaseUrl = "https://qzdoswvbnyteolycnlok.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF6ZG9zd3Zibnl0ZW9seWNubG9rIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mzk4NTI0OTksImV4cCI6MjA1NTQyODQ5OX0.bV6rBHT_6h-NFk15miILXGruwQO4yzG4ssOeftpFZ28"; 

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

const shake = keyframes`
  0%, 100% {
    transform: translateX(0);
  }
  10%, 30%, 50%, 70%, 90% {
    transform: translateX(-5px);
  }
  20%, 40%, 60%, 80% {
    transform: translateX(5px);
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

const LoginContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  width: 100vw;
  background-color: #9E122C;
  font-family: "Lilita One", sans-serif;
  padding: 20px;
  box-sizing: border-box;
  overflow-x: hidden;
  
  @media (max-width: 768px) {
    padding: 10px;
  }
  
  @media (max-width: 480px) {
    padding: 5px;
  }
`;

const LoginContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 1200px;
  
  @media (min-width: 992px) {
    flex-direction: row;
    justify-content: space-between;
  }
`;

const LoginBox = styled.div`
  background: #FCECDF;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0px 4px 20px rgba(0, 0, 0, 0.2);
  text-align: center;
  width: 100%;
  max-width: 400px;
  border: 3px solid #8B4513;
  animation: ${pulse} 2s ;
  
  @media (max-width: 768px) {
    max-width: 350px;
    border: 2px solid #8B4513;
  }
  
  @media (max-width: 480px) {
    max-width: 300px;
    padding: 1.5rem;
    border: 1px solid #8B4513;
  }
`;

const Title = styled.h2`
  color: #9E122C;
  margin-bottom: 1.5rem;
  font-size: 2.5rem;
  animation: ${bounce} 2s 3;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
  
  @media (max-width: 480px) {
    font-size: 1.8rem;
  }
`;

const InputGroup = styled.div`
  position: relative;
  margin-bottom: 1.5rem;
  width: 100%;
  padding-top: 10px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 15px;
  margin: 5px 0;
  border: 2px solid #8B4513;
  border-radius: 8px;
  outline: none;
  font-size: 16px;
  color: #9E122C;
  background-color: #fff;
  transition: all 0.3s ease;
  box-sizing: border-box;
  
  &:focus {
    border-color: #FBCB77;
    box-shadow: 0 0 5px rgba(251, 203, 119, 0.5);
  }
  
  &.error {
    border-color: #ff6b6b;
    animation: ${shake} 0.5s;
  }
`;

const InputLabel = styled.label`
  position: absolute;
  left: 15px;
  top: 0;
  background-color: #FCECDF;
  padding: 0 5px;
  font-size: 14px;
  color: #8B4513;
  font-weight: bold;
  z-index: 1;
`;

const LoginButton = styled.button`
  width: 100%;
  padding: 12px;
  margin-top: 20px;
  border: 3px solid #8B4513;
  border-radius: 8px;
  background-color: #FBCB77;
  color: #9E122C;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: "Lilita One", sans-serif;
  
  &:hover {
    background-color: #F99D90;
    color: #FCECDF;
    border-color: #A0522D;
    transform: translateY(-3px);
  }
  
  &:disabled {
    background-color: #ccc;
    color: #666;
    cursor: not-allowed;
    transform: none;
  }
  
  @media (max-width: 768px) {
    border: 2px solid #8B4513;
    font-size: 16px;
  }
  
  @media (max-width: 480px) {
    border: 1px solid #8B4513;
    font-size: 14px;
  }
`;

const ErrorText = styled.p`
  color: #ff6b6b;
  margin-top: 10px;
  font-size: 14px;
  font-weight: bold;
  text-align: left;
  padding-left: 5px;
`;

const SuccessText = styled.p`
  color: #4caf50;
  margin-top: 10px;
  font-size: 14px;
  font-weight: bold;
  text-align: left;
  padding-left: 5px;
`;

const Illustration = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 2rem;
  
  img {
    width: 100%;
    max-width: 350px;
    height: auto;
    object-fit: cover;
    animation: ${bounce} 3s infinite;
  }
  
  @media (min-width: 992px) {
    margin-bottom: 0;
    margin-right: 2rem;
    
    img {
      max-width: 400px;
    }
  }
`;

const BackButton = styled.button`
  background: none;
  border: none;
  color: #ff6b6b;
  font-size: 16px;
  cursor: pointer;
  margin-top: 20px;
  font-family: "Lilita One", sans-serif;
  display: flex;
  align-items: center;
  gap: 5px;
  
  &:hover {
    color:rgb(226, 15, 15);
  }
`;

const LoadingSpinner = styled.div`
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: #FCECDF;
  animation: spin 1s ease-in-out infinite;
  margin-right: 10px;
  
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const Login = () => {
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({ email: "", password: "", general: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");
  const navigate = useNavigate();

  const validateForm = () => {
    let isValid = true;
    const newErrors = { email: "", password: "", general: "" };
    
    // Email validation
    if (!credentials.email) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(credentials.email)) {
      newErrors.email = "Please enter a valid email";
      isValid = false;
    }
    
    // Password validation
    if (!credentials.password) {
      newErrors.password = "Password is required";
      isValid = false;
    } else if (credentials.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
      isValid = false;
    }
    
    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials({ ...credentials, [name]: value });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
    
    // Clear general error when user starts typing
    if (errors.general) {
      setErrors({ ...errors, general: "" });
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    setIsLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();
      
      // Simulate network delay for better UX
      setTimeout(() => {
        setIsLoading(false);
        setIsSubmitting(false);
        
        if (!response.ok) {
          // Handle specific error cases
          if (response.status === 401) {
            setErrors({ 
              ...errors, 
              general: "Invalid email or password. Please try again." 
            });
          } else if (response.status === 403) {
            if (data.detail && data.detail.toLowerCase().includes("pending approval")) {
              setErrors({
                ...errors,
                general: "Your account is pending approval by an admin. Please wait for approval."
              });
            } else {
              setErrors({
                ...errors,
                general: "Login failed. Please try again."
              });
            }
          } else {
            setErrors({ 
              ...errors, 
              general: data.detail || "Login failed. Please try again." 
            });
          }
          return;
        }

        localStorage.setItem("token", data.token);
        navigate("/dashboard");
      }, 1000);
      
    } catch (err) {
      setIsLoading(false);
      setIsSubmitting(false);
      setErrors({ 
        ...errors, 
        general: "Network error. Please check your connection and try again." 
      });
    }
  };

  const handleForgotPassword = async () => {
    setForgotError("");
    setForgotSuccess("");
    if (!forgotEmail) {
      setForgotError("Email is required");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(forgotEmail)) {
      setForgotError("Please enter a valid email");
      return;
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail, {
        redirectTo: `${window.location.origin}/auth/reset-password`
      });
      if (error) {
        setForgotError(error.message || "Failed to send reset email.");
      } else {
        setForgotSuccess("Password reset email sent! Please check your inbox.");
      }
    } catch {
      setForgotError("Network error. Please try again.");
    }
  };

  return (
    <LoginContainer>
      <LoginContent>
        <Illustration>
          <img src={Kids} alt="Kids Illustration" />
        </Illustration>
        <LoginBox>
          <Title>Login</Title>
          <form onSubmit={handleLogin}>
            <InputGroup>
              <InputLabel>Email</InputLabel>
              <Input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={credentials.email}
                onChange={handleChange}
                className={errors.email ? "error" : ""}
              />
              {errors.email && <ErrorText>{errors.email}</ErrorText>}
            </InputGroup>
            
            <InputGroup>
              <InputLabel>Password</InputLabel>
              <Input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={credentials.password}
                onChange={handleChange}
                className={errors.password ? "error" : ""}
              />
              {errors.password && <ErrorText>{errors.password}</ErrorText>}
            </InputGroup>
            
            {errors.general && <ErrorText>{errors.general}</ErrorText>}
            
            <LoginButton type="submit" disabled={isSubmitting}>
              {isLoading ? (
                <>
                  <LoadingSpinner />
                  Logging in...
                </>
              ) : (
                "Login"
              )}
            </LoginButton>
          </form>
          <Button
            variant="text"
            sx={{ color: "#9E122C", mt: 2, fontFamily: '"Lilita One", sans-serif' }}
            onClick={() => setForgotOpen(true)}
          >
            Forgot Password?
          </Button>
          <BackButton onClick={() => navigate("/")}>
            ← Back to Home
          </BackButton>
        </LoginBox>
      </LoginContent>
      <Dialog open={forgotOpen} onClose={() => { setForgotOpen(false); setForgotError(""); setForgotSuccess(""); }}>
        <DialogTitle sx={{ fontFamily: '"Lilita One", sans-serif', color: "#9E122C" }}>
          Reset Password
        </DialogTitle>
        <DialogContent>
          <Input
            type="email"
            placeholder="Enter your email"
            value={forgotEmail}
            onChange={e => setForgotEmail(e.target.value)}
            style={{ marginTop: 10, marginBottom: 10 }}
          />
          {forgotError && <ErrorText>{forgotError}</ErrorText>}
          {forgotSuccess && <SuccessText>{forgotSuccess}</SuccessText>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setForgotOpen(false)} sx={{ color: "#9E122C" }}>
            Cancel
          </Button>
          <Button onClick={handleForgotPassword} variant="contained" sx={{ backgroundColor: "#FBCB77", color: "#9E122C" }}>
            Send Reset Link
          </Button>
        </DialogActions>
      </Dialog>
    </LoginContainer>
  );
};

export default Login;
