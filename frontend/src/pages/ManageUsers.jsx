import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { authorizedFetch } from "../utils/api";

const Container = styled.div`
  min-height: 100vh;
  background: #9E122C;
  font-family: "Lilita One", sans-serif;
  padding: 40px 0;
`;

const Section = styled.div`
  background: #FCECDF;
  border-radius: 12px;
  border: 3px solid #8B4513;
  margin: 24px auto;
  max-width: 600px;
  padding: 24px;
`;

const Title = styled.h2`
  color: #9E122C;
  margin-bottom: 18px;
`;

const UserList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const UserItem = styled.li`
  padding: 14px 18px;
  border-radius: 8px;
  margin-bottom: 10px;
  background: #fff8f0;
  color: #9E122C;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  border: 1.5px solid #FBCB77;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: background 0.2s;
  &:hover {
    background: #FBCB77;
    color: #8B4513;
  }
`;

const Approval = styled.span`
  font-size: 0.95em;
  font-weight: bold;
  color: ${props => props.status === "approved" ? "#4caf50" : "#f44336"};
  background: ${props => props.status === "approved" ? "#e7fbe7" : "#ffeaea"};
  border-radius: 6px;
  padding: 3px 10px;
  margin-left: 10px;
`;

const BackButton = styled.button`
  background: #8B4513;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 10px 18px;
  font-size: 1em;
  font-family: inherit;
  margin: 0 auto 24px auto;
  display: block;
  cursor: pointer;
  &:hover {
    opacity: 0.9;
  }
`;

const ManageUsers = () => {
  const [students, setStudents] = useState([]);
  const [testMakers, setTestMakers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const resp = await authorizedFetch("http://127.0.0.1:8000/manage_users/overview");
        if (!resp.ok) throw new Error("Failed to fetch users");
        const data = await resp.json();
        setStudents(data.students || []);
        setTestMakers(data.test_makers || []);
      } catch (err) {
        setStudents([]);
        setTestMakers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleUserClick = (user) => {
    navigate(`/manage_users/user/${user.id}`);
  };

  return (
    <Container>
      <BackButton onClick={() => navigate("/dashboard")}>
        &larr; Back to Dashboard
      </BackButton>
      <Section>
        <Title>Test Makers</Title>
        {loading ? <div>Loading...</div> : (
          <UserList>
            {testMakers.map(user => (
              <UserItem key={user.id} onClick={() => handleUserClick(user)}>
                <span>{user.name} <span style={{fontWeight:400, fontSize:"0.95em"}}>({user.email})</span></span>
                <Approval status={user.approved ? "approved" : "pending"}>
                  {user.approved ? "approved" : "pending"}
                </Approval>
              </UserItem>
            ))}
            {testMakers.length === 0 && <li>No test makers found.</li>}
          </UserList>
        )}
      </Section>
      <Section>
        <Title>Students</Title>
        {loading ? <div>Loading...</div> : (
          <UserList>
            {students.map(user => (
              <UserItem key={user.id} onClick={() => handleUserClick(user)}>
                <span>{user.name} <span style={{fontWeight:400, fontSize:"0.95em"}}>({user.email})</span></span>
              </UserItem>
            ))}
            {students.length === 0 && <li>No students found.</li>}
          </UserList>
        )}
      </Section>
    </Container>
  );
};

export default ManageUsers;
