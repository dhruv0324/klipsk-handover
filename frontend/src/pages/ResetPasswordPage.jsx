import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { createClient } from "@supabase/supabase-js";
import styled from "styled-components";

// Supabase configuration
const supabaseUrl = "https://qzdoswvbnyteolycnlok.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF6ZG9zd3Zibnl0ZW9seWNubG9rIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mzk4NTI0OTksImV4cCI6MjA1NTQyODQ5OX0.bV6rBHT_6h-NFk15miILXGruwQO4yzG4ssOeftpFZ28";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Styled components
const Container = styled.div`
  max-width: 400px;
  margin: 60px auto;
  padding: 24px;
  background: #FCECDF;
  border-radius: 12px;
  border: 3px solid #8B4513;
`;

const Title = styled.h2`
  color: #9E122C;
  font-family: "Lilita One", sans-serif;
  text-align: center;
  margin-bottom: 24px;
`;

const Input = styled.input`
  width: 100%;
  margin-bottom: 12px;
  padding: 12px;
  border: 2px solid #8B4513;
  border-radius: 8px;
  &:focus {
    outline: none;
    border-color: #FBCB77;
  }
`;

const Button = styled.button`
  width: 100%;
  padding: 12px;
  background: #FBCB77;
  color: #9E122C;
  border: none;
  border-radius: 8px;
  font-family: "Lilita One", sans-serif;
  cursor: pointer;
  &:hover {
    background: #F99D90;
  }
`;

const ErrorMessage = styled.div`
  color: #f44336;
  margin-bottom: 8px;
  text-align: center;
`;

const SuccessMessage = styled.div`
  color: #4caf50;
  margin-bottom: 8px;
  text-align: center;
`;

const ResetPasswordPage = () => {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [type, setType] = useState("recovery"); // 'recovery' or 'signup'
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Check for type parameter in URL
    const params = new URLSearchParams(location.hash.substring(1));
    const typeParam = params.get("type");
    if (typeParam) {
      setType(typeParam);
    }

    // Check if we have a valid session from the recovery link
    const checkSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error || !session) {
        setError("Invalid or expired reset link. Please request a new one.");
        setTimeout(() => navigate("/login"), 3000);
      }
    };

    checkSession();
  }, [navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validate password
    if (!password || password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    // Validate confirmation
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({ password });
      
      if (error) {
        setError(error.message);
      } else {
        setSuccess("Password updated successfully! Redirecting to login...");
        // Sign out the user after password reset
        await supabase.auth.signOut();
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    }
  };

  return (
    <Container>
      <Title>
        {type === "recovery" ? "Reset Password" : "Set Password"}
      </Title>
      <form onSubmit={handleSubmit}>
        <Input
          type="password"
          placeholder="New password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <Input
          type="password"
          placeholder="Confirm new password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
        />
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {success && <SuccessMessage>{success}</SuccessMessage>}
        <Button type="submit">
          {type === "recovery" ? "Reset Password" : "Set Password"}
        </Button>
      </form>
    </Container>
  );
};

export default ResetPasswordPage;
