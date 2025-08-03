import React, { useEffect, useState } from 'react';
import { Container, Typography, Table, TableHead, TableRow, TableCell, TableBody, Button, Dialog, DialogTitle, DialogContent, DialogActions, Chip, Box } from '@mui/material';
import axios from 'axios';
import moment from 'moment';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { exportInvoicePdf } from '../utils/invoicePdf';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('/api/orders/my', { headers: { Authorization: `Bearer ${token}` } });
    setOrders(res.data);
  };

  const statusColor = status => {
    switch (status) {
      case 'pending': return 'warning';
      case 'processing': return 'info';
      case 'completed': return 'success';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const handleExportPDF = (order) => {
    console.log('Order xuất PDF:', order);
    exportInvoicePdf(order);
  };

  return (
    <Container sx={{ mt: 8, mb: 10 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>Đơn hàng của tôi</Typography>
      <Box sx={{ overflowX: 'auto', boxShadow: 2, borderRadius: 2, bgcolor: '#fff' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#e3eafc' }}>
            <TableRow>
              <TableCell>Mã đơn</TableCell>
              <TableCell>Ngày đặt</TableCell>
              <TableCell>Tổng tiền</TableCell>
              <TableCell>Phương thức</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell>Hành động</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map(order => (
              <TableRow key={order._id} hover>
                <TableCell>{order._id.slice(-6).toUpperCase()}</TableCell>
                <TableCell>{moment(order.createdAt).format('DD/MM/YYYY HH:mm')}</TableCell>
                <TableCell>{order.total?.toLocaleString()} VNĐ</TableCell>
                <TableCell>{order.paymentInfo?.method === 'bank' ? 'Chuyển khoản' : 'Tiền mặt'}</TableCell>
                <TableCell><Chip label={order.status} color={statusColor(order.status)} size="small" /></TableCell>
                <TableCell>
                  <Button size="small" onClick={() => setSelected(order)} variant="outlined">Xem</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
      <Dialog open={!!selected} onClose={() => setSelected(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Chi tiết đơn hàng</DialogTitle>
        <DialogContent>
          {selected && (
            <>
              <Typography variant="subtitle1" fontWeight={700}>Mã đơn: {selected._id.slice(-6).toUpperCase()}</Typography>
              <Typography>Ngày đặt: {moment(selected.createdAt).format('DD/MM/YYYY HH:mm')}</Typography>
              <Typography>Tổng tiền: {selected.total?.toLocaleString()} VNĐ</Typography>
              <Typography>Trạng thái: <Chip label={selected.status} color={statusColor(selected.status)} size="small" /></Typography>
              <Typography>Phương thức thanh toán: {selected.paymentInfo?.method === 'bank' ? 'Chuyển khoản' : 'Tiền mặt'}</Typography>
              <Typography sx={{ mt: 2 }}>Sản phẩm:</Typography>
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

export default Orders; 