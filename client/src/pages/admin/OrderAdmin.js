import React, { useEffect, useState } from 'react';
import { Container, Typography, Table, TableHead, TableRow, TableCell, TableBody, Button, Select, MenuItem, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Card, CardContent, Box, Stack, Avatar, Chip, Divider } from '@mui/material';
import axios from 'axios';
import moment from 'moment';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { exportInvoicePdf } from '../../utils/invoicePdf';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';

const OrderAdmin = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => { fetchOrders(); }, []);
  const fetchOrders = () => {
    const token = localStorage.getItem('token');
    axios.get('/api/orders', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setOrders(res.data));
  };
  const handleStatusChange = async (id, status) => {
    const token = localStorage.getItem('token');
    await axios.put(`/api/orders/${id}`, { status }, { headers: { Authorization: `Bearer ${token}` } });
    fetchOrders();
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Xác nhận xóa đơn hàng?')) return;
    const token = localStorage.getItem('token');
    await axios.delete(`/api/orders/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    fetchOrders();
  };
  const handleExportPDF = (order) => {
    exportInvoicePdf(order);
  };
  const filteredOrders = orders.filter(o => (o.user?.name || '').toLowerCase().includes(search.toLowerCase()));
  return (
    <Container sx={{ mt: 8 }}>
      <Card sx={{ mb: 3, bgcolor: '#1976d2', color: '#fff', borderRadius: 3, boxShadow: 3 }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: '#fff', color: '#1976d2', width: 48, height: 48 }}>
            <ShoppingCartIcon fontSize="large" />
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight={700}>Quản lý đơn hàng</Typography>
            <Typography variant="subtitle2">Theo dõi và xử lý đơn hàng laptop</Typography>
          </Box>
        </CardContent>
      </Card>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2} alignItems="center">
        <TextField label="Tìm kiếm khách hàng" value={search} onChange={e => setSearch(e.target.value)} sx={{ width: 300, bgcolor: '#fff', borderRadius: 1 }} />
      </Stack>
      <Box sx={{ overflowX: 'auto', boxShadow: 2, borderRadius: 2, bgcolor: '#fff' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#e3eafc' }}>
            <TableRow>
              <TableCell>Khách hàng</TableCell>
              <TableCell>Tổng tiền</TableCell>
              <TableCell>Phương thức</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell>Ngày tạo</TableCell>
              <TableCell>Hành động</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredOrders.map(order => (
              <TableRow key={order._id} hover>
                <TableCell>
                  <Button variant="text" onClick={() => setSelected(order)}>{order.user?.name || 'Ẩn'}</Button>
                </TableCell>
                <TableCell>{order.total?.toLocaleString()} VNĐ</TableCell>
                <TableCell>{order.paymentInfo?.method === 'bank' ? 'Chuyển khoản' : 'Tiền mặt'}</TableCell>
                <TableCell>
                  <Select
                    value={order.status}
                    onChange={e => handleStatusChange(order._id, e.target.value)}
                    size="small"
                  >
                    <MenuItem value="pending">Chờ xử lý</MenuItem>
                    <MenuItem value="processing">Đang xử lý</MenuItem>
                    <MenuItem value="completed">Hoàn thành</MenuItem>
                    <MenuItem value="cancelled">Đã huỷ</MenuItem>
                  </Select>
                </TableCell>
                <TableCell>{moment(order.createdAt).format('DD/MM/YYYY HH:mm')}</TableCell>
                <TableCell>
                  <Button color="error" size="small" onClick={() => handleDelete(order._id)} variant="outlined">Xóa</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
      <Dialog open={!!selected} onClose={() => setSelected(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#1976d2' }}>Chi tiết đơn hàng</DialogTitle>
        <DialogContent>
          {selected && (
            <>
              <Box display="flex" flexDirection="column" alignItems="center" mb={2}>
                <Avatar src={selected.user?.avatar} sx={{ width: 80, height: 80, mb: 1, border: '2px solid #1976d2' }} />
                <Typography variant="h6">{selected.user?.name}</Typography>
                <Chip
                  icon={selected.user?.isVerified ? <VerifiedUserIcon color="primary" /> : null}
                  label={selected.user?.isVerified ? 'Đã xác thực' : 'Chưa xác thực'}
                  color={selected.user?.isVerified ? 'success' : 'warning'}
                  size="small"
                  sx={{ mt: 1 }}
                />
              </Box>
              <Typography>Email: {selected.user?.email}</Typography>
              <Typography>Số điện thoại: {selected.user?.phone || '---'}</Typography>
              <Typography>Địa chỉ: {selected.user?.address || '---'}</Typography>
              <Typography>Ngày sinh: {selected.user?.dob || '---'}</Typography>
              <Typography>Số CCCD: {selected.user?.cccd ? selected.user.cccd.replace(/.(?=.{4})/g, '*') : '---'}</Typography>
              <Typography>Quyền: {selected.user?.role}</Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" fontWeight={700}>Thông tin giao hàng</Typography>
              <Typography>Địa chỉ: {selected.paymentInfo?.address || '---'}</Typography>
              <Typography>Số điện thoại: {selected.paymentInfo?.phone || '---'}</Typography>
              <Typography>Phương thức thanh toán: {selected.paymentInfo?.method === 'bank' ? 'Chuyển khoản' : 'Tiền mặt'}</Typography>
              <Typography>Tình trạng thanh toán: {selected.isPaid ? 'Đã thanh toán' : 'Chưa thanh toán'}</Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" fontWeight={700}>Thông tin đơn hàng</Typography>
              <Typography>Tổng tiền: {selected.total?.toLocaleString()} VNĐ</Typography>
              <Typography>Trạng thái: {selected.status}</Typography>
              <Typography>Ngày tạo: {moment(selected.createdAt).format('DD/MM/YYYY HH:mm')}</Typography>
              <Typography>Chi tiết sản phẩm:</Typography>
              <ul>
                {selected.items?.map((item, idx) => (
                  <li key={idx}>{item.product?.name} x {item.quantity} ({item.price?.toLocaleString()} VNĐ)</li>
                ))}
              </ul>
              <Button variant="contained" color="primary" sx={{ mt: 2 }} onClick={() => handleExportPDF(selected)}>Xuất hóa đơn PDF</Button>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)} fullWidth>Đóng</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default OrderAdmin; 