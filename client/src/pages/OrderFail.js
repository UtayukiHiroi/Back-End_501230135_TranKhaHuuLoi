import React from 'react';
import { Container, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const OrderFail = () => {
  const navigate = useNavigate();
  return (
    <Container sx={{ mt: 10, textAlign: 'center' }}>
      <Typography variant="h4" color="error" fontWeight={700} gutterBottom>Đặt hàng thất bại!</Typography>
      <Typography variant="body1" mb={3}>Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại hoặc liên hệ hỗ trợ.</Typography>
      <Button variant="contained" color="primary" onClick={() => navigate('/checkout')}>Quay lại thanh toán</Button>
    </Container>
  );
};

export default OrderFail; 