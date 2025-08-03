import React from 'react';
import { Container, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const OrderSuccess = () => {
  const navigate = useNavigate();
  return (
    <Container sx={{ mt: 10, textAlign: 'center' }}>
      <Typography variant="h4" color="success.main" fontWeight={700} gutterBottom>Đặt hàng thành công!</Typography>
      <Typography variant="body1" mb={3}>Cảm ơn bạn đã đặt hàng. Đơn hàng của bạn đã được ghi nhận.</Typography>
      <Button variant="contained" color="primary" onClick={() => navigate('/orders')}>Xem đơn hàng của tôi</Button>
    </Container>
  );
};

export default OrderSuccess; 