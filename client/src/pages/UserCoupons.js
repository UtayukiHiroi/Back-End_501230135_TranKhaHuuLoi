import React, { useEffect, useState } from 'react';
import { Container, Typography, Grid, Card, CardContent, CardMedia, Chip, Box, Stack } from '@mui/material';
import axios from 'axios';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import EventIcon from '@mui/icons-material/Event';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BlockIcon from '@mui/icons-material/Block';

const UserCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get('/api/coupons/my', { headers: { Authorization: `Bearer ${token}` } });
      setCoupons(res.data);
    } catch (err) {
      setCoupons([]);
    }
    setLoading(false);
  };

  return (
    <Container maxWidth="md" sx={{ mt: 8, mb: 10 }}>
      <Typography variant="h4" fontWeight={700} mb={4} align="center">Coupon của tôi</Typography>
      {loading ? (
        <Typography align="center">Đang tải...</Typography>
      ) : coupons.length === 0 ? (
        <Typography align="center" color="text.secondary">Bạn chưa sở hữu coupon nào.</Typography>
      ) : (
        <Grid container spacing={3}>
          {coupons.map(coupon => (
            <Grid item xs={12} sm={6} md={4} key={coupon._id}>
              <Card sx={{ borderRadius: 4, boxShadow: 4, position: 'relative', overflow: 'visible', bgcolor: '#f8fafc' }}>
                {coupon.image && (
                  <CardMedia
                    component="img"
                    height="120"
                    image={coupon.image}
                    alt={coupon.code}
                    sx={{ objectFit: 'cover', borderRadius: '16px 16px 0 0' }}
                  />
                )}
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                    <LocalOfferIcon color="primary" />
                    <Typography variant="h6" fontWeight={700}>{coupon.code}</Typography>
                  </Stack>
                  <Typography color="text.secondary" mb={1}>{coupon.description}</Typography>
                  {coupon.eventInfo && (
                    <Chip icon={<EventIcon />} label={coupon.eventInfo} color="info" size="small" sx={{ mb: 1 }} />
                  )}
                  {coupon.condition && (
                    <Typography variant="body2" color="warning.main" mb={1}>Điều kiện: {coupon.condition}</Typography>
                  )}
                  <Typography variant="body2" color="success.main" mb={1}>Giá trị: {coupon.value}{coupon.type === 'all' ? ' VNĐ' : coupon.type === 'percent' ? '%' : ''}</Typography>
                  <Typography variant="body2" color="text.secondary" mb={1}>
                    Hiệu lực: {coupon.startDate ? new Date(coupon.startDate).toLocaleDateString() : '---'} - {coupon.endDate ? new Date(coupon.endDate).toLocaleDateString() : '---'}
                  </Typography>
                  <Chip
                    icon={coupon.isActive ? <CheckCircleIcon /> : <BlockIcon />}
                    label={coupon.isActive ? 'Đang hoạt động' : 'Ngừng'}
                    color={coupon.isActive ? 'success' : 'default'}
                    size="small"
                  />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default UserCoupons; 