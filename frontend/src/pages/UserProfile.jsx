import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Avatar,
  Grid,
  Card,
  CardContent,
  Divider,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { authorizedFetch } from '../utils/api';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import BadgeIcon from '@mui/icons-material/Badge';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { useNavigate } from 'react-router-dom';

// Styled Components
const ProfileContainer = styled(Container)(({ theme }) => ({
  marginTop: theme.spacing(4),
  marginBottom: theme.spacing(4)
}));

const ProfileCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: 20,
  backgroundColor: '#FCECDF',
  border: '3px solid #8B4513',
  boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '120px',
    background: 'linear-gradient(135deg, #9E122C 0%, #7a0e22 100%)',
    zIndex: 0
  }
}));

const LargeAvatar = styled(Avatar)(({ theme }) => ({
  width: 120,
  height: 120,
  border: '4px solid #FCECDF',
  backgroundColor: '#9E122C',
  color: '#FCECDF',
  fontSize: '3rem',
  marginBottom: theme.spacing(2),
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
  zIndex: 1
}));

const InfoCard = styled(Card)(({ theme }) => ({
  height: '100%',
  backgroundColor: 'rgba(255, 255, 255, 0.9)',
  borderRadius: theme.spacing(2),
  border: '2px solid #8B4513',
  padding: theme.spacing(1),
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: theme.shadows[10]
  }
}));

const InfoItem = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  marginBottom: theme.spacing(2),
  color: '#8B4513'
}));

const IconWrapper = styled(Box)(({ theme }) => ({
  marginRight: theme.spacing(2),
  color: '#9E122C',
  display: 'flex',
  alignItems: 'center'
}));

const LoadingContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '60vh',
  gap: theme.spacing(2)
}));

const UserProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState({
    name: '',
    email: '',
    contact_number: ''
  });
  const [editLoading, setEditLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await authorizedFetch('http://127.0.0.1:8000/profile/me');
        if (!response.ok) {
          throw new Error('Failed to fetch profile');
        }
        const data = await response.json();
        setProfile(data);
      } catch (err) {
        console.error('Error fetching profile:', err);
        setError("Failed to load profile. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const canEdit = profile && (profile.role === "student" || profile.role === "test_maker");

  const handleEditOpen = () => {
    setEditData({
      name: profile.name || '',
      email: profile.email || '',
      contact_number: profile.contact_number || ''
    });
    setEditOpen(true);
  };

  const handleEditChange = (field) => (event) => {
    setEditData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleEditSave = async () => {
    setEditLoading(true);
    try {
      const response = await authorizedFetch('http://127.0.0.1:8000/profile/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editData)
      });
      if (!response.ok) throw new Error('Failed to update profile');
      const updated = await response.json();
      setProfile(updated);
      setEditOpen(false);
    } catch (err) {
      setError('Failed to update profile. Please try again.');
    } finally {
      setEditLoading(false);
    }
  };

  if (loading) {
    return (
      <LoadingContainer>
        <CircularProgress size={60} sx={{ color: '#9E122C' }} />
        <Typography variant="h6" sx={{ color: '#9E122C', mt: 2 }}>
          Loading your profile...
        </Typography>
      </LoadingContainer>
    );
  }

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <ProfileContainer maxWidth="md">
      <Box sx={{ mb: 2 }}>
        <Button
          variant="contained"
          sx={{
            backgroundColor: '#FBCB77',
            color: '#9E122C',
            fontFamily: '"Lilita One", sans-serif',
            '&:hover': { backgroundColor: '#F99D90' }
          }}
          onClick={() => navigate('/dashboard')}
        >
          ← Back to Dashboard
        </Button>
      </Box>
      <ProfileCard elevation={3}>
        <Box sx={{ position: 'relative' }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              position: 'relative',
              zIndex: 1
            }}
          >
            <LargeAvatar>
              <AccountCircleIcon sx={{ fontSize: 80 }} />
            </LargeAvatar>
            <Typography
              variant="h4"
              gutterBottom
              sx={{
                color: '#9E122C',
                fontFamily: '"Lilita One", sans-serif',
                textAlign: 'center',
                mb: 3
              }}
            >
              {profile.name}
            </Typography>
            <Divider 
              sx={{ 
                width: '50%', 
                mb: 4, 
                backgroundColor: '#8B4513',
                height: '2px'
              }} 
            />
            {canEdit && (
              <Button
                variant="contained"
                sx={{
                  backgroundColor: '#FBCB77',
                  color: '#9E122C',
                  fontFamily: '"Lilita One", sans-serif',
                  mb: 2,
                  '&:hover': { backgroundColor: '#F99D90' }
                }}
                onClick={handleEditOpen}
              >
                Edit Profile
              </Button>
            )}
          </Box>

          <Grid container spacing={3} sx={{ mt: 2 }}>
            <Grid item xs={12} md={6}>
              <InfoCard>
                <CardContent>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                      color: '#9E122C',
                      fontFamily: '"Lilita One", sans-serif',
                      mb: 3
                    }}
                  >
                    Personal Information
                  </Typography>
                  <InfoItem>
                    <IconWrapper>
                      <PersonIcon />
                    </IconWrapper>
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Username
                      </Typography>
                      <Typography variant="body1">{profile.username}</Typography>
                    </Box>
                  </InfoItem>
                  <InfoItem>
                    <IconWrapper>
                      <EmailIcon />
                    </IconWrapper>
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Email Address
                      </Typography>
                      <Typography variant="body1">{profile.email}</Typography>
                    </Box>
                  </InfoItem>
                  <InfoItem>
                    <IconWrapper>
                      <PhoneIcon />
                    </IconWrapper>
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Contact Number
                      </Typography>
                      <Typography variant="body1">{profile.contact_number}</Typography>
                    </Box>
                  </InfoItem>
                </CardContent>
              </InfoCard>
            </Grid>

            <Grid item xs={12} md={6}>
              <InfoCard>
                <CardContent>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                      color: '#9E122C',
                      fontFamily: '"Lilita One", sans-serif',
                      mb: 3
                    }}
                  >
                    Account Information
                  </Typography>
                  <InfoItem>
                    <IconWrapper>
                      <BadgeIcon />
                    </IconWrapper>
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Role
                      </Typography>
                      <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                        {profile.role.replace('_', ' ')}
                      </Typography>
                    </Box>
                  </InfoItem>
                  <InfoItem>
                    <IconWrapper>
                      <CalendarTodayIcon />
                    </IconWrapper>
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Member Since
                      </Typography>
                      <Typography variant="body1">
                        {new Date(profile.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </Typography>
                    </Box>
                  </InfoItem>
                </CardContent>
              </InfoCard>
            </Grid>
          </Grid>
        </Box>
      </ProfileCard>
      {/* Edit Profile Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          <TextField
            margin="normal"
            label="Name"
            fullWidth
            value={editData.name}
            onChange={handleEditChange('name')}
          />
          <TextField
            margin="normal"
            label="Email"
            fullWidth
            value={editData.email}
            onChange={handleEditChange('email')}
          />
          <TextField
            margin="normal"
            label="Contact Number"
            fullWidth
            value={editData.contact_number}
            onChange={handleEditChange('contact_number')}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)} sx={{ color: '#9E122C' }}>
            Cancel
          </Button>
          <Button
            onClick={handleEditSave}
            variant="contained"
            disabled={editLoading}
            sx={{
              backgroundColor: '#FBCB77',
              color: '#9E122C',
              fontFamily: '"Lilita One", sans-serif',
              '&:hover': { backgroundColor: '#F99D90' }
            }}
          >
            {editLoading ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </ProfileContainer>
  );
};

export default UserProfile;