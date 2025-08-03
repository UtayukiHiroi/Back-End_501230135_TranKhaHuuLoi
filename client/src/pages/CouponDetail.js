import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Typography, Box, Card, CardMedia, CardContent, Chip, Button, Avatar, Stack } from '@mui/material';
import axios from 'axios';
import dayjs from 'dayjs';
import LinkIcon from '@mui/icons-material/Link';

const CouponDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState(null);
  const [event, setEvent] = useState(null);

  useEffect(() => {
    axios.get(`/api/coupons/${id}`).then(res => {
      setCoupon(res.data);
      if (res.data.event) {
        axios.get(`/api/events/${res.data.event}`).then(ev => setEvent(ev.data));
      }
    });
  }, [id]);

  if (!coupon) return <Typography align="center" sx={{ mt: 8 }}>Đang tải...</Typography>;

  return (
    <Container maxWidth="sm" sx={{ mt: 6, mb: 10 }}>
      <Card sx={{ borderRadius: 4, boxShadow: 4, mb: 4 }}>
        {coupon.image && <CardMedia component="img" height="160" image={coupon.image} alt={coupon.code} sx={{ objectFit: 'cover' }} />}
        <CardContent>
          <Typography variant="h4" fontWeight={700} mb={2}>{coupon.code}</Typography>
          {coupon.shortDesc && <Typography color="text.secondary" mb={1}>{coupon.shortDesc}</Typography>}
          <Typography variant="body1" mb={2}>{coupon.description}</Typography>
          {coupon.reason && <Typography fontSize={15} color="info.main" mb={2}>Lý do phát: {coupon.reason}</Typography>}
          <Stack direction="row" spacing={1} mb={2} flexWrap="wrap">
            <Chip label={`Giá trị: ${coupon.value}${coupon.type === 'percent' ? '%' : ' VNĐ'}`} color="success" />
            <Chip label={coupon.isActive ? 'Đang hoạt động' : 'Ngừng'} color={coupon.isActive ? 'success' : 'default'} />
            <Chip label={`Số lượng: ${coupon.quantity}`} />
            <Chip label={`Hiệu lực: ${coupon.startDate ? dayjs(coupon.startDate).format('DD/MM/YYYY') : '---'} - ${coupon.endDate ? dayjs(coupon.endDate).format('DD/MM/YYYY') : '---'}`} />
            {coupon.condition && <Chip label={`Điều kiện: ${coupon.condition}`} color="warning" />}
          </Stack>
          {event && (
            <Box mb={2}>
              <Typography variant="subtitle1" fontWeight={600} mb={1}>Sự kiện liên quan:</Typography>
              <Card sx={{ borderRadius: 3, boxShadow: 2, p: 2, cursor: 'pointer' }} onClick={() => navigate(`/events/${event._id}`)}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar src={event.banner} variant="rounded" sx={{ width: 56, height: 56 }} />
                  <Box>
                    <Typography fontWeight={600}>{event.name}</Typography>
                    <Typography color="text.secondary" fontSize={14}>{event.shortDesc || event.description}</Typography>
                  </Box>
                </Box>
                {event.detailLink && <Button startIcon={<LinkIcon />} href={event.detailLink} target="_blank" sx={{ mt: 1 }}>Xem chi tiết event</Button>}
              </Card>
            </Box>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

export default CouponDetail; 