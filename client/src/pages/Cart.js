import React, { useEffect, useState } from 'react';
import { Container, Typography, Table, TableHead, TableRow, TableCell, TableBody, Button, TextField, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    setCart(JSON.parse(localStorage.getItem('cart') || '[]'));
  }, [navigate]);

  const handleQuantityChange = (id, quantity) => {
    const newCart = cart.map(item => item._id === id ? { ...item, quantity: Math.max(1, Number(quantity)) } : item);
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const handleRemove = (id) => {
    const newCart = cart.filter(item => item._id !== id);
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (cart.length === 0) return <Container sx={{ mt: 8 }}><Typography>Giỏ hàng trống</Typography></Container>;

  return (
    <Container sx={{ mt: 8 }}>
      <Typography variant="h5" gutterBottom>Giỏ hàng của bạn</Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Sản phẩm</TableCell>
            <TableCell>Giá</TableCell>
            <TableCell>Số lượng</TableCell>
            <TableCell>Thành tiền</TableCell>
            <TableCell>Hành động</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {cart.map(item => (
            <TableRow key={item._id}>
              <TableCell>{item.name}</TableCell>
              <TableCell>{item.price.toLocaleString()} VNĐ</TableCell>
              <TableCell>
                <TextField
                  type="number"
                  value={item.quantity}
                  onChange={e => handleQuantityChange(item._id, e.target.value)}
                  inputProps={{ min: 1, style: { width: 60 } }}
                  size="small"
                />
              </TableCell>
              <TableCell>{(item.price * item.quantity).toLocaleString()} VNĐ</TableCell>
              <TableCell>
                <Button color="error" size="small" onClick={() => handleRemove(item._id)}>Xóa</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Box display="flex" justifyContent="flex-end" alignItems="center" mt={2}>
        <Typography variant="h6" mr={3}>Tổng: {total.toLocaleString()} VNĐ</Typography>
        <Button variant="contained" color="primary" onClick={handleCheckout}>Thanh toán</Button>
      </Box>
    </Container>
  );
};

export default Cart; 