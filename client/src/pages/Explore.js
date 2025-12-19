import React from 'react';
import { Container, Typography, Paper, Box, Grid } from '@mui/material';

const Explore = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Explore Public Goals
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Discover learning goals from other users
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6} lg={4}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" gutterBottom>
                Explore Feature
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This page will show public goals from other users.
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default Explore;