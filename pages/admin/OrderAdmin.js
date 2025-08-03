import React, { useEffect, useState } from 'react';
import { Container, Typography, Button, Table, TableHead, TableRow, TableCell, TableBody, Select, MenuItem } from '@mui/material';
import axios from 'axios';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const OrderAdmin = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchOrders();
  }, []);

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

  const handleExportInvoice = (order) => {
    const doc = new jsPDF();
    doc.text('HÓA ĐƠN BÁN HÀNG', 70, 10);
    doc.text(`Mã đơn hàng: ${order._id}`, 10, 20);
    doc.text(`Khách hàng: ${order.user?.name || ''}`, 10, 30);
    doc.text(`Ngày: ${new Date(order.createdAt).toLocaleString()}`, 10, 40);
    const rows = order.products.map(item => [item.product?.name || '', item.quantity, item.product?.price?.toLocaleString() || '', (item.quantity * (item.product?.price || 0)).toLocaleString()]);
    doc.autoTable({
      head: [['Sản phẩm', 'Số lượng', 'Đơn giá', 'Thành tiền']],
      body: rows,
      startY: 50
    });
    doc.text(`Tổng tiền: ${order.total.toLocaleString()} VNĐ`, 10, doc.lastAutoTable.finalY + 10);
    doc.save(`invoice_${order._id}.pdf`);
  };

  return (
    <Container sx={{ mt: 8 }}>
      <Typography variant="h5" gutterBottom>Quản lý đơn hàng</Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Khách hàng</TableCell>
            <TableCell>Tổng tiền</TableCell>
            <TableCell>Trạng thái</TableCell>
            <TableCell>Hành động</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map(order => (
            <TableRow key={order._id}>
              <TableCell>{order.user?.name || 'Ẩn'}</TableCell>
              <TableCell>{order.total.toLocaleString()} VNĐ</TableCell>
              <TableCell>
                <Select
                  value={order.status}
                  onChange={e => handleStatusChange(order._id, e.target.value)}
                  size="small"
                >
                  <MenuItem value="pending">Chờ xử lý</MenuItem>
                  <MenuItem value="processing">Đang xử lý</MenuItem>
                  <MenuItem value="completed">Hoàn thành</MenuItem>
                  <MenuItem value="cancelled">Đã hủy</MenuItem>
                </Select>
              </TableCell>
              <TableCell>
                <Button color="error" size="small" onClick={() => handleDelete(order._id)}>Xóa</Button>
                <Button color="info" size="small" onClick={() => handleExportInvoice(order)} sx={{ ml: 1 }}>Xuất hóa đơn</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Container>
  );
};

export default OrderAdmin; 