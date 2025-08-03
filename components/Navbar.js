import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component={Link} to="/" sx={{ flexGrow: 1, color: 'inherit', textDecoration: 'none' }}>
          Laptop Shop
        </Typography>
        <Box>
          <Button color="inherit" component={Link} to="/products">Sản phẩm</Button>
          {user && user.role === 'admin' && (
            <Button color="inherit" component={Link} to="/admin">Admin</Button>
          )}
          {user ? (
            <Button color="inherit" onClick={handleLogout}>Đăng xuất</Button>
          ) : (
            <>
              <Button color="inherit" component={Link} to="/login">Đăng nhập</Button>
              <Button color="inherit" component={Link} to="/register">Đăng ký</Button>
            </>
          )}
          {user && (
            <>
              <Button color="inherit" component={Link} to="/cart">Giỏ hàng</Button>
              <Button color="inherit" component={Link} to="/profile">Cá nhân</Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar; 