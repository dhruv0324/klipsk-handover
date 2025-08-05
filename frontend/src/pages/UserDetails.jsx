import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useParams, useNavigate } from "react-router-dom";
import { authorizedFetch } from "../utils/api";

const Container = styled.div`
  min-height: 100vh;
  background: #9E122C;
  font-family: "Lilita One", sans-serif;
  padding: 40px 0;
`;

const Card = styled.div`
  background: #FCECDF;
  border-radius: 12px;
  border: 3px solid #8B4513;
  margin: 24px auto;
  max-width: 500px;
  padding: 32px;
`;

const Title = styled.h2`
  color: #9E122C;
  margin-bottom: 18px;
`;

const Detail = styled.div`
  margin-bottom: 14px;
  font-size: 1.1em;
  color: #8B4513;
`;

const Button = styled.button`
  background: ${props => props.danger ? "#f44336" : "#4caf50"};
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 10px 18px;
  font-size: 1em;
  font-family: inherit;
  margin-right: 12px;
  cursor: pointer;
  margin-top: 10px;
  &:hover {
    opacity: 0.9;
  }
`;

const Approval = styled.span`
  font-size: 1em;
  font-weight: bold;
  color: ${props => props.status === "approved" ? "#4caf50" : "#f44336"};
  background: ${props => props.status === "approved" ? "#e7fbe7" : "#ffeaea"};
  border-radius: 6px;
  padding: 3px 10px;
  margin-left: 10px;
`;

const UserDetails = () => {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      const resp = await authorizedFetch(`http://127.0.0.1:8000/manage_users/user/${userId}`);
      if (!resp.ok) {
        setUser(null);
        setLoading(false);
        return;
      }
      const data = await resp.json();
      setUser(data);
      setLoading(false);
    };
    fetchUser();
  }, [userId]);

  const handleApprove = async () => {
    setActionLoading(true);
    const resp = await authorizedFetch(`http://127.0.0.1:8000/manage_users/user/${userId}/approve`, {
      method: "POST"
    });
    if (resp.ok) {
      setUser({ ...user, approved: true });
    }
    setActionLoading(false);
  };

  const handleRemove = async () => {
    if (!window.confirm("Are you sure you want to remove this user?")) return;
    setActionLoading(true);
    const resp = await authorizedFetch(`http://127.0.0.1:8000/manage_users/user/${userId}`, {
      method: "DELETE"
    });
    if (resp.ok) {
      navigate("/manage_users");
    }
    setActionLoading(false);
  };

  if (loading) return <Container><Card>Loading...</Card></Container>;
  if (!user) return <Container><Card>User not found.</Card></Container>;

  return (
    <Container>
      <Card>
        <Title>User Details</Title>
        {/* Back Button */}
        <Button
          style={{ background: "#8B4513", marginBottom: "18px" }}
          onClick={() => navigate("/manage-users")}
        >
          &larr; Back
        </Button>
        <Detail><b>Name:</b> {user.name}</Detail>
        <Detail><b>Email:</b> {user.email}</Detail>
        <Detail><b>Role:</b> {user.role}</Detail>
        {user.role === "test_maker" && (
          <Detail>
            <b>Status:</b>
            <Approval status={user.approved ? "approved" : "pending"}>
              {user.approved ? "approved" : "pending"}
            </Approval>
          </Detail>
        )}
        <div>
          {user.role === "test_maker" && !user.approved && (
            <Button onClick={handleApprove} disabled={actionLoading}>
              {actionLoading ? "Approving..." : "Approve"}
            </Button>
          )}
          <Button danger onClick={handleRemove} disabled={actionLoading}>
            {actionLoading ? "Removing..." : "Remove User"}
          </Button>
        </div>
      </Card>
    </Container>
  );
};

export default UserDetails;
