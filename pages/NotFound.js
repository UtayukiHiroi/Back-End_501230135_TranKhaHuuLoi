import React from 'react';
import { Container, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <Container sx={{ mt: 8, textAlign: 'center' }}>
    <Typography variant="h4" gutterBottom>404 - Không tìm thấy trang</Typography>
    <Button variant="contained" color="primary" component={Link} to="/">
      Về trang chủ
    </Button>
  </Container>
);

export default NotFound; 