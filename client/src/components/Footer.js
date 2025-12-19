import React from 'react';
import { Box, Container, Typography, Link as MuiLink, IconButton } from '@mui/material';
import { GitHub, Twitter, LinkedIn } from '@mui/icons-material';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: 'auto',
        backgroundColor: (theme) => theme.palette.grey[100],
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="xl">
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} Roadmap Tracker. All rights reserved.
          </Typography>
          
          <Box sx={{ mt: { xs: 2, sm: 0 } }}>
            <IconButton 
              size="small" 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              <GitHub />
            </IconButton>
            <IconButton 
              size="small" 
              href="https://twitter.com" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              <Twitter />
            </IconButton>
            <IconButton 
              size="small" 
              href="https://linkedin.com" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              <LinkedIn />
            </IconButton>
          </Box>
          
          <Box sx={{ mt: { xs: 2, sm: 0 } }}>
            <MuiLink href="#" variant="body2" color="text.secondary" sx={{ mx: 1 }}>
              Privacy Policy
            </MuiLink>
            <MuiLink href="#" variant="body2" color="text.secondary" sx={{ mx: 1 }}>
              Terms of Service
            </MuiLink>
            <MuiLink href="#" variant="body2" color="text.secondary" sx={{ mx: 1 }}>
              Contact
            </MuiLink>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;