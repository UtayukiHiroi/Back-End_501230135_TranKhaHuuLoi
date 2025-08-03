import React from 'react';
import { Container, Typography, Grid, Button } from '@mui/material';
import { Link } from 'react-router-dom';

const Dashboard = () => (
  <Container sx={{ mt: 8 }}>
    <Typography variant="h4" gutterBottom>Admin Dashboard</Typography>
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6} md={3}>
        <Button fullWidth variant="contained" color="primary" component={Link} to="/admin/products">Quản lý sản phẩm</Button>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Button fullWidth variant="contained" color="secondary" component={Link} to="/admin/users">Quản lý người dùng</Button>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Button fullWidth variant="contained" color="success" component={Link} to="/admin/orders">Quản lý đơn hàng</Button>
      </Grid>
    </Grid>
  </Container>
);

export default Dashboard; 