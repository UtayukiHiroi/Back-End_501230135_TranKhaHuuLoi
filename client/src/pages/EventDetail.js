import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Typography, Box, Card, CardMedia, CardContent, Grid, Chip, Button, Avatar, Stack } from '@mui/material';
import axios from 'axios';
import dayjs from 'dayjs';
import LinkIcon from '@mui/icons-material/Link';

const EventDetail = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);

  useEffect(() => {
    axios.get(`/api/events/${id}`).then(res => setEvent(res.data));
  }, [id]);

  if (!event) return <Typography align="center" sx={{ mt: 8 }}>Đang tải...</Typography>;

  return (
    <Container maxWidth="md" sx={{ mt: 6, mb: 10 }}>
      <Card sx={{ borderRadius: 4, boxShadow: 4, mb: 4 }}>
        {event.banner && <CardMedia component="img" height="320" image={event.banner} alt={event.name} sx={{ objectFit: 'cover' }} />}
        <CardContent>
          <Typography variant="h4" fontWeight={700} mb={2}>{event.name}</Typography>
          {event.shortDesc && <Typography color="text.secondary" mb={1}>{event.shortDesc}</Typography>}
          {event.detailLink && <Button startIcon={<LinkIcon />} href={event.detailLink} target="_blank" sx={{ mb: 2 }}>Xem chi tiết ngoài</Button>}
          <Typography variant="body1" mb={2}>{event.description}</Typography>
          {event.images && event.images.length > 0 && (
            <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', mb: 2 }}>
              {event.images.map((img, idx) => (
                <CardMedia key={idx} component="img" image={img} alt={`event-img-${idx}`} sx={{ width: 180, height: 120, objectFit: 'cover', borderRadius: 2 }} />
              ))}
            </Box>
          )}
          {event.howToJoin && <Typography variant="subtitle1" fontWeight={600} mt={2}>Cách tham gia:</Typography>}
          {event.howToJoin && <Typography mb={2}>{event.howToJoin}</Typography>}
          <Grid container spacing={2} mb={2}>
            <Grid item><Chip label={event.type} color="primary" /></Grid>
            <Grid item><Chip label={`Từ: ${event.startDate ? dayjs(event.startDate).format('DD/MM/YYYY') : '---'}`} /></Grid>
            <Grid item><Chip label={`Đến: ${event.endDate ? dayjs(event.endDate).format('DD/MM/YYYY') : '---'}`} /></Grid>
            {event.condition && <Grid item><Chip label={`Điều kiện: ${event.condition}`} color="warning" /></Grid>}
            <Grid item><Chip label={event.isActive ? 'Đang hoạt động' : 'Ngừng'} color={event.isActive ? 'success' : 'default'} /></Grid>
          </Grid>
          {event.gifts && event.gifts.length > 0 && (
            <Box mb={2}>
              <Typography variant="subtitle1" fontWeight={600}>Quà tặng/Ưu đãi:</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {event.gifts.map((gift, idx) => (
                  <Chip key={idx} label={gift} color="secondary" />
                ))}
              </Stack>
            </Box>
          )}
          <Typography variant="h6" mt={3} mb={1}>Sản phẩm áp dụng:</Typography>
          <Grid container spacing={2} mb={2}>
            {(event.products || []).map(p => (
              <Grid item xs={12} sm={6} md={4} key={p._id}>
                <Card sx={{ borderRadius: 3, boxShadow: 2, p: 1 }}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar src={p.image} variant="rounded" sx={{ width: 56, height: 56 }} />
                    <Box>
                      <Typography fontWeight={600}>{p.name}</Typography>
                      <Typography color="text.secondary" fontSize={14}>{p.price?.toLocaleString()} VNĐ</Typography>
                    </Box>
                  </Box>
                  <Button variant="outlined" size="small" fullWidth sx={{ mt: 1 }} href={`/product/${p._id}`}>Xem sản phẩm</Button>
                </Card>
              </Grid>
            ))}
          </Grid>
          <Typography variant="h6" mt={3} mb={1}>Mã giảm giá/Coupon áp dụng:</Typography>
          <Grid container spacing={2} mb={2}>
            {(event.coupons || []).map(c => (
              <Grid item xs={12} sm={6} md={4} key={c._id}>
                <Card sx={{ borderRadius: 3, boxShadow: 2, p: 2 }}>
                  <Typography fontWeight={700} color="primary" mb={1}>{c.code}</Typography>
                  <Typography color="text.secondary" mb={1}>{c.shortDesc || c.description}</Typography>
                  {c.reason && <Typography fontSize={13} color="info.main" mb={1}>Lý do phát: {c.reason}</Typography>}
                  <Chip label={`Giá trị: ${c.value}${c.type === 'percent' ? '%' : ' VNĐ'}`} color="success" />
                  <Typography fontSize={13} mt={1}>Hiệu lực: {c.startDate ? dayjs(c.startDate).format('DD/MM/YYYY') : '---'} - {c.endDate ? dayjs(c.endDate).format('DD/MM/YYYY') : '---'}</Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    </Container>
  );
};

export default EventDetail; 