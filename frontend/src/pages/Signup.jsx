import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import Kids from "../assests/landingpgkids.png";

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

const SignupContainer = styled.div`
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

const SignupContent = styled.div`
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

const SignupBox = styled.div`
  background: #FCECDF;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0px 4px 20px rgba(0, 0, 0, 0.2);
  text-align: center;
  width: 100%;
  max-width: 500px;
  border: 3px solid #8B4513;
  animation: ${pulse} 2s 1;
  
  @media (max-width: 768px) {
    max-width: 450px;
    border: 2px solid #8B4513;
  }
  
  @media (max-width: 480px) {
    max-width: 350px;
    padding: 1.5rem;
    border: 1px solid #8B4513;
  }
`;

const Title = styled.h2`
  color: #9E122C;
  margin-bottom: 1.5rem;
  font-size: 2.5rem;
  animation: ${bounce} 2s 1;
  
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

const Select = styled.select`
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
  cursor: pointer;
  
  &:focus {
    border-color: #FBCB77;
    box-shadow: 0 0 5px rgba(251, 203, 119, 0.5);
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

const SignupButton = styled.button`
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
  text-align: center;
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
    animation: ${bounce} 3s 1;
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
  color: #FCECDF;
  font-size: 16px;
  cursor: pointer;
  margin-top: 20px;
  font-family: "Lilita One", sans-serif;
  display: flex;
  align-items: center;
  gap: 5px;
  
  &:hover {
    color: #FBCB77;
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

const Signup = () => {
  const [user, setUser] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    contact_number: "",
    role: "student",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [userExists, setUserExists] = useState(false);
  const navigate = useNavigate();

  const validateForm = async () => {
    let isValid = true;
    const newErrors = {};

    // Full Name: Required, min 3 chars, only alphabets and spaces
    if (!user.name) {
      newErrors.name = "Full Name is required";
      isValid = false;
    } else if (user.name.length < 3) {
      newErrors.name = "Full Name must be at least 3 characters";
      isValid = false;
    } else if (!/^[A-Za-z ]+$/.test(user.name)) {
      newErrors.name = "Full Name can only contain alphabets and spaces";
      isValid = false;
    }

    // Username: Required, 3–15 chars, only letters, numbers, underscores, unique
    if (!user.username) {
      newErrors.username = "Username is required";
      isValid = false;
    } else if (!/^[A-Za-z0-9_]{3,15}$/.test(user.username)) {
      newErrors.username = "Username must be 3-15 characters, only letters, numbers, and underscores";
      isValid = false;
    } else {
      // Uniqueness check (call backend)
      try {
        const resp = await fetch(`http://127.0.0.1:8000/auth/check-username?username=${encodeURIComponent(user.username)}`);
        const data = await resp.json();
        if (data.exists) {
          newErrors.username = "Username already taken";
          isValid = false;
        }
      } catch {
        // Ignore network error for username check
      }
    }

    // Email: Required, valid format
    if (!user.email) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
      newErrors.email = "Please enter a valid email";
      isValid = false;
    }

    // Password: Required, min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
    if (!user.password) {
      newErrors.password = "Password is required";
      isValid = false;
    } else if (
      !/^.*(?=.{8,})(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).*$/.test(user.password)
    ) {
      newErrors.password =
        "Password must be at least 8 characters and include uppercase, lowercase, number, and special character";
      isValid = false;
    }

    // Contact: Required, valid 10-digit Indian mobile number, no country code
    if (!user.contact_number) {
      newErrors.contact_number = "Contact number is required";
      isValid = false;
    } else if (!/^[6-9]\d{9}$/.test(user.contact_number)) {
      newErrors.contact_number = "Enter a valid 10-digit Indian mobile number";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
    
    // Reset user exists error
    if (userExists) {
      setUserExists(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    setErrors({});
    setUserExists(false);
    setSuccessMessage("");

    setIsSubmitting(true);
    setIsLoading(true);

    // Use the new async validateForm
    const valid = await validateForm();
    if (!valid) {
      setIsSubmitting(false);
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });

      const data = await response.json();
      
      // Simulate network delay for better UX
      setTimeout(() => {
        setIsLoading(false);
        setIsSubmitting(false);
        
        if (!response.ok) {
          if (data.detail === "User with this email already exists.") {
            setUserExists(true);
            setErrors({ ...errors, email: "This email is already registered" });
          } else {
            setErrors({ ...errors, general: data.detail || "Signup failed. Please try again." });
          }
          return;
        }

        setSuccessMessage("Signup successful! Redirecting to login...");
        setTimeout(() => navigate("/login"), 2000);
      }, 1000);
      
    } catch {
      setIsLoading(false);
      setIsSubmitting(false);
      setErrors({ 
        ...errors, 
        general: "Network error. Please check your connection and try again." 
      });
    }
  };

  return (
    <SignupContainer>
      <SignupContent>
        <Illustration>
          <img src={Kids} alt="Kids Illustration" />
        </Illustration>
        
        <SignupBox>
          <Title>Signup</Title>
          <form onSubmit={handleSignup}>
            <InputGroup>
              <InputLabel>Full Name</InputLabel>
              <Input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={user.name}
                onChange={handleChange}
                className={errors.name ? "error" : ""}
              />
              {errors.name && <ErrorText>{errors.name}</ErrorText>}
            </InputGroup>
            
            <InputGroup>
              <InputLabel>Username</InputLabel>
              <Input
                type="text"
                name="username"
                placeholder="Choose a username"
                value={user.username}
                onChange={handleChange}
                className={errors.username ? "error" : ""}
              />
              {errors.username && <ErrorText>{errors.username}</ErrorText>}
            </InputGroup>
            
            <InputGroup>
              <InputLabel>Email</InputLabel>
              <Input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={user.email}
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
                placeholder="Create a password"
                value={user.password}
                onChange={handleChange}
                className={errors.password ? "error" : ""}
              />
              {errors.password && <ErrorText>{errors.password}</ErrorText>}
            </InputGroup>
            
            <InputGroup>
              <InputLabel>Contact Number</InputLabel>
              <Input
                type="text"
                name="contact_number"
                placeholder="Enter your contact number"
                value={user.contact_number}
                onChange={handleChange}
                className={errors.contact_number ? "error" : ""}
              />
              {errors.contact_number && <ErrorText>{errors.contact_number}</ErrorText>}
            </InputGroup>
            
            <InputGroup>
              <InputLabel>Role</InputLabel>
              <Select
                name="role"
                value={user.role}
                onChange={handleChange}
              >
                <option value="student">Student</option>
                <option value="test_maker">Test Maker</option>
              </Select>
            </InputGroup>
            
            {errors.general && <ErrorText>{errors.general}</ErrorText>}
            {successMessage && <SuccessText>{successMessage}</SuccessText>}
            
            <SignupButton type="submit" disabled={isSubmitting}>
              {isLoading ? (
                <>
                  <LoadingSpinner />
                  Creating account...
                </>
              ) : (
                "Signup"
              )}
            </SignupButton>
          </form>
          
          {userExists && (
            <BackButton onClick={() => navigate("/login")}>
              ← Already have an account? Login
            </BackButton>
          )}
          
          <BackButton onClick={() => navigate("/")}>
            ← Back to Home
          </BackButton>
        </SignupBox>
      </SignupContent>
    </SignupContainer>
  );
};

export default Signup;
