import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Container, Typography, Box, Button, Alert } from '@mui/material';
import axios from 'axios';

const QRPayment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [message, setMessage] = React.useState('');
  const order = location.state;

  if (!order) return <Container sx={{ mt: 8 }}><Alert severity="error">Không có thông tin đơn hàng!</Alert></Container>;

  // Tạo QR VietQR thật (dùng API vietqr.io)
  const bankInfo = {
    accountName: 'CONG TY ABC',
    accountNumber: '123456789',
    bankCode: 'VCB',
  };
  const qrContent = `https://img.vietqr.io/image/${bankInfo.bankCode}-${bankInfo.accountNumber}-compact2.png?amount=${order.total}&addInfo=THANH%20TOAN%20DON%20HANG%20${order.name}`;

  const handleConfirm = async () => {
    setMessage('');
    const token = localStorage.getItem('token');
    try {
      await axios.post('/api/orders', {
        products: order.cart.map(item => ({ product: item._id, quantity: item.quantity })),
        total: order.total,
        paymentInfo: { name: order.name, address: order.address, phone: order.phone, method: 'bank' },
        userNote: order.userNote,
        coupon: order.coupon || undefined
      }, { headers: { Authorization: `Bearer ${token}` } });
      localStorage.removeItem('cart');
      navigate('/orders');
    } catch (err) {
      setMessage('Lỗi khi xác nhận chuyển khoản!');
    }
  };

  return (
    <Container sx={{ mt: 8, mb: 8 }}>
      <Typography variant="h5" align="center" gutterBottom>Chuyển khoản thanh toán đơn hàng</Typography>
      <Box textAlign="center" mt={3}>
        <img src={qrContent} alt="QR chuyển khoản" style={{ width: 260, height: 260, marginBottom: 8 }} />
        <Typography variant="body1" mt={2}>STK: <b>{bankInfo.accountNumber}</b> ({bankInfo.accountName})<br/>Ngân hàng: {bankInfo.bankCode}</Typography>
        <Typography variant="body2" color="secondary">Nội dung: THANH TOAN DON HANG {order.name}</Typography>
        <Typography variant="body2" color="secondary">Số tiền: {order.total.toLocaleString()} VNĐ</Typography>
        <Button variant="contained" color="success" sx={{ mt: 3 }} onClick={handleConfirm}>Tôi đã chuyển khoản</Button>
        {message && <Alert severity="error" sx={{ mt: 2 }}>{message}</Alert>}
      </Box>
    </Container>
  );
};

export default QRPayment; 