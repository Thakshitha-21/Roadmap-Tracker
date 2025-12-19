import React from 'react';
import { Container, Typography, Paper, Box } from '@mui/material';
import { useParams } from 'react-router-dom';

const GoalDetail = () => {
  const { id } = useParams();

  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Goal Details
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Goal ID: {id}
        </Typography>
        <Paper sx={{ p: 3, mt: 2 }}>
          <Typography variant="body1">
            Goal detail page will be implemented here.
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default GoalDetail;