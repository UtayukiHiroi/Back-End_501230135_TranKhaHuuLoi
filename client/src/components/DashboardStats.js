import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
  CircularProgress
} from '@mui/material';
import {
  TrendingUp,
  People,
  ShoppingCart,
  Inventory,
  AttachMoney,
  CheckCircle,
  Cancel,
  Pending,
  Store
} from '@mui/icons-material';
import axios from 'axios';

const DashboardStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/dashboard/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setStats(response.data.data);
      } else {
        setError('Không thể tải dữ liệu thống kê');
      }
    } catch (err) {
      console.error('Dashboard stats error:', err);
      setError('Lỗi khi tải dữ liệu thống kê');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box textAlign="center" p={4}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  if (!stats) return null;

  const statsCards = [
    {
      title: 'Tổng doanh thu',
      value: formatCurrency(stats.revenue.total),
      subtitle: `Tháng này: ${formatCurrency(stats.revenue.monthly)}`,
      icon: <AttachMoney />,
      color: '#4caf50',
      bgColor: '#e8f5e8'
    },
    {
      title: 'Tổng đơn hàng',
      value: stats.orders.total,
      subtitle: `Hoàn thành: ${stats.orders.completed}`,
      icon: <ShoppingCart />,
      color: '#2196f3',
      bgColor: '#e3f2fd'
    },
    {
      title: 'Người dùng',
      value: stats.users.total,
      subtitle: `Đã xác thực: ${stats.users.verified}`,
      icon: <People />,
      color: '#ff9800',
      bgColor: '#fff3e0'
    },
    {
      title: 'Sản phẩm',
      value: stats.products.total,
      subtitle: `Đang bán: ${stats.products.active}`,
      icon: <Inventory />,
      color: '#9c27b0',
      bgColor: '#f3e5f5'
    }
  ];

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box mb={4}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Dashboard Thống Kê
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Tổng quan hoạt động website
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} mb={4}>
        {statsCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{ 
              height: '100%',
              background: `linear-gradient(135deg, ${card.bgColor} 0%, white 100%)`,
              border: `1px solid ${card.color}20`,
              '&:hover': { 
                transform: 'translateY(-4px)',
                boxShadow: 4,
                transition: 'all 0.3s ease'
              }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <Avatar sx={{ bgcolor: card.color, mr: 2 }}>
                    {card.icon}
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold" color={card.color}>
                      {card.value}
                    </Typography>
                    <Typography variant="h6" color="text.primary">
                      {card.title}
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {card.subtitle}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Order Status */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Trạng thái đơn hàng
              </Typography>
              <Box mt={2}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Box display="flex" alignItems="center">
                    <CheckCircle sx={{ color: '#4caf50', mr: 1 }} />
                    <Typography>Hoàn thành</Typography>
                  </Box>
                  <Typography fontWeight="bold">{stats.orders.completed}</Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={(stats.orders.completed / stats.orders.total) * 100} 
                  sx={{ mb: 2, bgcolor: '#f5f5f5', '& .MuiLinearProgress-bar': { bgcolor: '#4caf50' } }}
                />

                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Box display="flex" alignItems="center">
                    <Pending sx={{ color: '#ff9800', mr: 1 }} />
                    <Typography>Đang xử lý</Typography>
                  </Box>
                  <Typography fontWeight="bold">{stats.orders.pending}</Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={(stats.orders.pending / stats.orders.total) * 100} 
                  sx={{ mb: 2, bgcolor: '#f5f5f5', '& .MuiLinearProgress-bar': { bgcolor: '#ff9800' } }}
                />

                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Box display="flex" alignItems="center">
                    <Cancel sx={{ color: '#f44336', mr: 1 }} />
                    <Typography>Đã hủy</Typography>
                  </Box>
                  <Typography fontWeight="bold">{stats.orders.cancelled}</Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={(stats.orders.cancelled / stats.orders.total) * 100} 
                  sx={{ bgcolor: '#f5f5f5', '& .MuiLinearProgress-bar': { bgcolor: '#f44336' } }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Top Products */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Sản phẩm bán chạy
              </Typography>
              <Box mt={2}>
                {stats.topProducts.slice(0, 5).map((product, index) => (
                  <Box key={product._id} display="flex" alignItems="center" mb={2}>
                    <Avatar 
                      src={product.image} 
                      sx={{ mr: 2, width: 40, height: 40 }}
                    >
                      <Store />
                    </Avatar>
                    <Box flex={1}>
                      <Typography variant="body2" fontWeight="bold" noWrap>
                        {product.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Đã bán: {product.totalSold} | {formatCurrency(product.revenue)}
                      </Typography>
                    </Box>
                    <Chip 
                      label={`#${index + 1}`} 
                      size="small" 
                      color={index === 0 ? 'primary' : 'default'}
                    />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Orders */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Đơn hàng gần đây
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Mã đơn</TableCell>
                      <TableCell>Khách hàng</TableCell>
                      <TableCell>Tổng tiền</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell>Ngày tạo</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.recentOrders.map((order) => (
                      <TableRow key={order._id}>
                        <TableCell>#{order._id.slice(-6)}</TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {order.user?.name || 'N/A'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {order.user?.email || 'N/A'}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell fontWeight="bold">
                          {formatCurrency(order.total)}
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={order.status} 
                            size="small"
                            color={
                              order.status === 'completed' ? 'success' :
                              order.status === 'pending' ? 'warning' : 'error'
                            }
                          />
                        </TableCell>
                        <TableCell>{formatDate(order.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardStats;
