import React from 'react';
import { Container, Typography, Paper, Box, Avatar } from '@mui/material';

const Profile = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Profile
        </Typography>
        <Paper sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <Avatar sx={{ width: 80, height: 80, mr: 3 }}>D</Avatar>
            <Box>
              <Typography variant="h5">Demo User</Typography>
              <Typography variant="body2" color="text.secondary">
                demo@example.com
              </Typography>
            </Box>
          </Box>
          <Typography variant="body1">
            Profile page will be implemented here.
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default Profile;