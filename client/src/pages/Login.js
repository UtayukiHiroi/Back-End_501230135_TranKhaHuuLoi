import React, { useState } from 'react';
import { Container, Typography, TextField, Button, Box, Card, CardContent, InputAdornment, IconButton, Alert } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import PhoneIcon from '@mui/icons-material/Phone';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

const Login = ({ onSuccess, setTab = null }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const [showForgot, setShowForgot] = useState(false);
  const [recoverEmail, setRecoverEmail] = useState('');
  const [resetMsg, setResetMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      if (onSuccess) onSuccess();
      const user = res.data.user || JSON.parse(localStorage.getItem('user'));
      if (user && user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError('Đăng nhập thất bại!');
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/auth/forgot-password', { email: recoverEmail });
      setResetMsg('Đã gửi mã khôi phục! Vui lòng kiểm tra email.');
    } catch (err) {
      setResetMsg('Không gửi được mã khôi phục!');
    }
  };

  if (showForgot) {
    return (
      <Container maxWidth="sm" sx={{ mt: 6, mb: 6 }}>
        <Card sx={{ maxWidth: 420, mx: 'auto', p: 3, borderRadius: 4, boxShadow: 3 }}>
          <CardContent>
            <Typography variant="h5" align="center" gutterBottom>Quên mật khẩu</Typography>
            <Box component="form" onSubmit={handleForgot} noValidate>
              <TextField
                label="Email"
                type="email"
                fullWidth
                margin="normal"
                value={recoverEmail}
                onChange={e => setRecoverEmail(e.target.value)}
                required
                InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon /></InputAdornment> }}
              />
              {resetMsg && <Alert severity={resetMsg.includes('gửi') ? 'success' : 'error'} sx={{ mt: 2 }}>{resetMsg}</Alert>}
              <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>
                Gửi mã khôi phục
              </Button>
              <Button color="inherit" fullWidth sx={{ mt: 1 }} onClick={() => setShowForgot(false)}>
                Quay lại đăng nhập
              </Button>
              <Button color="inherit" fullWidth sx={{ mt: 1 }} onClick={() => navigate('/') }>
                Về trang chủ
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 6, mb: 6 }}>
      <Card sx={{ maxWidth: 420, mx: 'auto', p: 3, borderRadius: 4, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h5" align="center" gutterBottom>Đăng nhập</Typography>
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              label="Email"
              type="email"
              fullWidth
              margin="normal"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon /></InputAdornment> }}
            />
            <TextField
              label="Mật khẩu"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              margin="normal"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              InputProps={{
                startAdornment: <InputAdornment position="start"><LockIcon /></InputAdornment>,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
            <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>
              Đăng nhập
            </Button>
            <Button color="secondary" fullWidth sx={{ mt: 1 }} onClick={() => setShowForgot(true)}>
              Quên mật khẩu?
            </Button>
            <Button color="inherit" fullWidth sx={{ mt: 1 }} onClick={() => { if (setTab) setTab(1); }} disabled={!setTab}>
              Chưa có tài khoản? Đăng ký ngay
            </Button>
            <Button color="inherit" fullWidth sx={{ mt: 1 }} onClick={() => navigate('/') }>
              Về trang chủ
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Login; 