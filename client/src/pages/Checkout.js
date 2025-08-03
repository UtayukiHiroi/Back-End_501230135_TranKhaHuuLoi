import React, { useState, useEffect } from 'react';
import { Container, Typography, Table, TableHead, TableRow, TableCell, TableBody, Button, TextField, Box, Radio, RadioGroup, FormControlLabel, FormLabel, FormControl, Alert, CircularProgress } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import QRCode from 'qrcode.react';

const Checkout = () => {
  const [cart, setCart] = useState([]);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [couponCode, setCouponCode] = useState('');
  const [couponInfo, setCouponInfo] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [userNote, setUserNote] = useState('');
  const [showQR, setShowQR] = useState(false);
  const [qrOrderInfo, setQrOrderInfo] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    setCart(JSON.parse(localStorage.getItem('cart') || '[]'));
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) setName(user.name);
    // Tự động điền lại thông tin đã nhập gần nhất nếu có
    const saved = JSON.parse(localStorage.getItem('checkoutHistory') || '{}');
    if (saved) {
      if (saved.name) setName(saved.name);
      if (saved.address) setAddress(saved.address);
      if (saved.phone) setPhone(saved.phone);
      if (saved.userNote) setUserNote(saved.userNote);
    }
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = couponInfo?.discountInfo?.discountAmount || 0;
  const total = Math.max(subtotal - discount, 0);

  const handleCheckCoupon = async () => {
    setCouponError('');
    setCouponInfo(null);
    if (!couponCode) return;
    setCheckingCoupon(true);
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      
      // Sử dụng API apply để tính toán giảm giá chính xác
      const res = await axios.post('/api/coupons/apply', {
        code: couponCode,
        userId: user?._id,
        orderValue: subtotal
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      setCouponInfo(res.data);
    } catch (err) {
      setCouponError(err?.response?.data?.message || 'Mã không hợp lệ hoặc đã hết hạn!');
    } finally {
      setCheckingCoupon(false);
    }
  };

  const validateAddress = addr => addr && addr.length >= 10 && /\d/.test(addr);
  const validatePhone = phone => /^0\d{9,10}$/.test(phone);

  const handleOrder = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!name || !validateAddress(address) || !validatePhone(phone)) {
      setMessage('Vui lòng nhập đúng tên, địa chỉ (có số nhà, tên đường, tối thiểu 10 ký tự) và số điện thoại hợp lệ!');
      return;
    }
    if (couponCode && !couponInfo) {
      setMessage('Vui lòng kiểm tra và áp dụng mã coupon trước khi đặt hàng!');
      return;
    }
    if (paymentMethod === 'bank') {
      // Chuyển sang trang QR riêng, truyền đủ thông tin đơn hàng
      setQrOrderInfo({
        cart,
        name,
        address,
        phone,
        total,
        userNote,
        coupon: couponInfo || undefined
      });
      navigate('/qr-payment', { state: {
        cart,
        name,
        address,
        phone,
        total,
        userNote,
        coupon: couponInfo || undefined
      }});
      return;
    }
    const token = localStorage.getItem('token');
    try {
      // Nếu chuyển khoản, chỉ hiện QR sau khi đặt hàng thành công
      if (paymentMethod === 'bank') {
        setShowQR(true);
        setMessage('Vui lòng quét mã QR để chuyển khoản. Sau khi chuyển khoản xong, nhấn xác nhận đã chuyển khoản!');
        return;
      }
      await axios.post('/api/orders', {
        products: cart.map(item => ({ product: item._id, quantity: item.quantity })),
        total,
        paymentInfo: { name, address, phone, method: paymentMethod },
        userNote,
        coupon: couponInfo || undefined
      }, { headers: { Authorization: `Bearer ${token}` } });
      localStorage.removeItem('cart');
      navigate('/order-success');
    } catch (err) {
      navigate('/order-fail');
    }
  };

  const handleBankTransferConfirm = async () => {
    // Gửi đơn hàng khi user xác nhận đã chuyển khoản
    const token = localStorage.getItem('token');
    try {
      await axios.post('/api/orders', {
        products: cart.map(item => ({ product: item._id, quantity: item.quantity })),
        total,
        paymentInfo: { name, address, phone, method: paymentMethod },
        userNote,
        coupon: couponInfo || undefined
      }, { headers: { Authorization: `Bearer ${token}` } });
      localStorage.removeItem('cart');
      navigate('/order-success');
    } catch (err) {
      navigate('/order-fail');
    }
  };

  if (cart.length === 0) return <Container sx={{ mt: 8 }}><Typography>Giỏ hàng trống</Typography></Container>;

  const bankInfo = {
    accountName: 'CONG TY ABC',
    accountNumber: '123456789',
    bankCode: 'VCB',
  };
  const qrContent = `https://img.vietqr.io/image/${bankInfo.bankCode}-${bankInfo.accountNumber}-compact2.png?amount=${total}&addInfo=THANH%20TOAN%20DON%20HANG%20${name}`;

  return (
    <Container sx={{ mt: 8 }}>
      <Typography variant="h5" gutterBottom>Thanh toán</Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Sản phẩm</TableCell>
            <TableCell>Giá</TableCell>
            <TableCell>Số lượng</TableCell>
            <TableCell>Thành tiền</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {cart.map(item => (
            <TableRow key={item._id}>
              <TableCell>{item.name}</TableCell>
              <TableCell>{item.price.toLocaleString()} VNĐ</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>{(item.price * item.quantity).toLocaleString()} VNĐ</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Typography variant="h6" mt={2}>Tạm tính: {subtotal.toLocaleString()} VNĐ</Typography>
      <Box display="flex" alignItems="center" gap={2} mt={2}>
        <TextField label="Nhập mã coupon" value={couponCode} onChange={e => setCouponCode(e.target.value)} size="small" />
        <Button variant="outlined" onClick={handleCheckCoupon} disabled={checkingCoupon || !couponCode}>Áp dụng</Button>
        {checkingCoupon && <CircularProgress size={20} />}
      </Box>
      {couponError && <Alert severity="error" sx={{ mt: 1 }}>{couponError}</Alert>}
      {couponInfo && (
        <Alert severity="success" sx={{ mt: 1 }}>
          Áp dụng mã thành công! Giảm {discount.toLocaleString()} VNĐ
          {couponInfo.coupon?.discountType === 'percentage' && (
            <span> ({couponInfo.coupon.value}%)</span>
          )}
        </Alert>
      )}
      <Typography variant="h6" mt={2}>Tổng thanh toán: {total.toLocaleString()} VNĐ</Typography>
      <Box component="form" onSubmit={handleOrder} mt={3}>
        <TextField label="Tên người nhận" value={name} onChange={e => { setName(e.target.value); localStorage.setItem('checkoutHistory', JSON.stringify({ name: e.target.value, address, phone, userNote })); }} fullWidth margin="normal" />
        <TextField label="Địa chỉ" value={address} onChange={e => { setAddress(e.target.value); localStorage.setItem('checkoutHistory', JSON.stringify({ name, address: e.target.value, phone, userNote })); }} fullWidth margin="normal" />
        <TextField label="Số điện thoại" value={phone} onChange={e => { setPhone(e.target.value); localStorage.setItem('checkoutHistory', JSON.stringify({ name, address, phone: e.target.value, userNote })); }} fullWidth margin="normal" />
        <TextField label="Ghi chú cho đơn hàng" value={userNote} onChange={e => { setUserNote(e.target.value); localStorage.setItem('checkoutHistory', JSON.stringify({ name, address, phone, userNote: e.target.value })); }} fullWidth margin="normal" multiline rows={2} />
        <FormControl component="fieldset" margin="normal" fullWidth>
          <FormLabel component="legend">Phương thức thanh toán</FormLabel>
          <RadioGroup row value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
            <FormControlLabel value="cash" control={<Radio />} label="Tiền mặt" />
            <FormControlLabel value="bank" control={<Radio />} label="Chuyển khoản" />
          </RadioGroup>
        </FormControl>
        {/* Nếu chọn chuyển khoản, chỉ hiện QR sau khi đặt hàng */}
        {paymentMethod === 'bank' && showQR && (
          <Box mt={2} textAlign="center">
            <Typography color="primary" fontWeight={600} mb={1}>Quét mã QR để chuyển khoản đúng số tiền</Typography>
            <img src={qrContent} alt="QR chuyển khoản" style={{ width: 220, height: 220, marginBottom: 8 }} />
            <Typography variant="body2">STK: <b>{bankInfo.accountNumber}</b> ({bankInfo.accountName})<br/>Ngân hàng: {bankInfo.bankCode}</Typography>
            <Typography variant="body2" color="secondary">Nội dung: THANH TOAN DON HANG {name}</Typography>
            <Typography variant="body2" color="secondary">Số tiền: {total.toLocaleString()} VNĐ</Typography>
            <Button variant="contained" color="success" sx={{ mt: 2 }} onClick={handleBankTransferConfirm}>Tôi đã chuyển khoản</Button>
          </Box>
        )}
        {(!showQR || paymentMethod !== 'bank') && (
          <Button type="submit" variant="contained" color="primary" fullWidth>Đặt hàng</Button>
        )}
      </Box>
      {message && <Typography color="success.main" mt={2}>{message}</Typography>}
    </Container>
  );
};

export default Checkout; 