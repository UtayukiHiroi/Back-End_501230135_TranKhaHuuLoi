import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Paper,
  CircularProgress
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import axios from 'axios';

const VerifyOTP = ({ email, onBack, onSuccess }) => {
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyMsg, setVerifyMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Nếu không có email từ props, thử lấy từ URL params hoặc localStorage
    if (!email) {
      const params = new URLSearchParams(window.location.search);
      const emailFromParams = params.get('email');
      const emailFromStorage = localStorage.getItem('pendingEmail');
      
      if (emailFromParams) {
        // Nếu có email từ URL, chuyển về trang verify-otp riêng
        navigate(`/verify-otp?email=${emailFromParams}`);
        return;
      } else if (emailFromStorage) {
        // Nếu có email từ localStorage, sử dụng
        return;
      } else {
        // Nếu không có email, chuyển về trang đăng ký
        navigate('/register');
        return;
      }
    }
  }, [email, navigate]);

  const handleVerify = async (e) => {
    e.preventDefault();
    const currentEmail = email || localStorage.getItem('pendingEmail');
    if (!currentEmail) {
      setVerifyMsg('Không tìm thấy email để xác thực!');
      return;
    }

    console.log('Gửi xác thực OTP:', currentEmail, verifyCode);
    setLoading(true);
    setVerifyMsg('');

    try {
      const res = await axios.post('/api/auth/verify-email', { 
        email: currentEmail, 
        token: verifyCode 
      });
      
      console.log('Kết quả xác thực:', res.data);
      setVerifyMsg('Xác thực email thành công!');
      
      if (res.data.token && res.data.user) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        localStorage.removeItem('pendingEmail'); // Xóa email pending
        window.dispatchEvent(new Event('userChanged'));
        
        if (onSuccess) {
          // Nếu có callback onSuccess (trong modal), gọi nó
          onSuccess();
        } else {
          // Nếu không có (trang riêng), chuyển về trang chủ sau 2 giây
          setTimeout(() => {
            window.location.href = '/';
          }, 2000);
        }
      }
    } catch (err) {
      console.error('Lỗi xác thực:', err);
      setVerifyMsg('Mã xác nhận không đúng hoặc đã hết hạn!');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    const currentEmail = email || localStorage.getItem('pendingEmail');
    if (!currentEmail) {
      setVerifyMsg('Không tìm thấy email để gửi lại OTP!');
      return;
    }

    setLoading(true);
    setVerifyMsg('');

    try {
      await axios.post('/api/auth/resend-otp', { email: currentEmail });
      setVerifyMsg('Đã gửi lại mã OTP!');
    } catch (err) {
      setVerifyMsg('Không thể gửi lại mã OTP!');
    } finally {
      setLoading(false);
    }
  };

  const currentEmail = email || localStorage.getItem('pendingEmail');
  if (!currentEmail) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8, mb: 10 }}>
        <Typography align="center">Đang tải...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 8, mb: 10 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <EmailIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
          <Typography variant="h4" fontWeight={700} mb={1}>
            Xác thực Email
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Nhập mã xác nhận đã gửi về email
          </Typography>
          <Typography variant="body2" color="primary.main" fontWeight={600} mt={1}>
            {currentEmail}
          </Typography>
        </Box>

        <form onSubmit={handleVerify}>
          <TextField
            label="Mã xác nhận"
            fullWidth
            margin="normal"
            value={verifyCode}
            onChange={(e) => setVerifyCode(e.target.value)}
            required
            autoFocus
            inputProps={{ maxLength: 6 }}
          />
          
          <Button 
            type="submit" 
            variant="contained" 
            color="primary" 
            fullWidth 
            size="large"
            disabled={loading || !verifyCode}
            sx={{ mt: 2, mb: 2 }}
          >
            {loading ? <CircularProgress size={24} /> : 'Xác nhận'}
          </Button>
        </form>

        <Button 
          variant="outlined" 
          fullWidth 
          onClick={handleResendOTP}
          disabled={loading}
          sx={{ mb: 2 }}
        >
          Gửi lại mã OTP
        </Button>

        <Button 
          variant="text" 
          fullWidth 
          onClick={onBack ? onBack : () => navigate('/register')}
          disabled={loading}
        >
          Quay lại đăng ký
        </Button>

        {verifyMsg && (
          <Alert 
            severity={verifyMsg.includes('thành công') ? 'success' : 'error'} 
            sx={{ mt: 2 }}
          >
            {verifyMsg}
          </Alert>
        )}
      </Paper>
    </Container>
  );
};

export default VerifyOTP; 