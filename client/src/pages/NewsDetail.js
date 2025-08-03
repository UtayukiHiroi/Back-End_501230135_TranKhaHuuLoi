import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Typography, Card, CardMedia, CardContent, Box } from '@mui/material';
import axios from 'axios';
import dayjs from 'dayjs';

const NewsDetail = () => {
  const { id } = useParams();
  const [news, setNews] = useState(null);

  useEffect(() => {
    axios.get(`/api/news/${id}`).then(res => setNews(res.data));
  }, [id]);

  if (!news) return <Typography align="center" sx={{ mt: 8 }}>Đang tải...</Typography>;

  return (
    <Container maxWidth="md" sx={{ mt: 6, mb: 10 }}>
      <Card sx={{ borderRadius: 4, boxShadow: 4, mb: 4 }}>
        {news.image && <CardMedia component="img" height="240" image={news.image} alt={news.title} sx={{ objectFit: 'cover' }} />}
        <CardContent>
          <Typography variant="h4" fontWeight={700} mb={2}>{news.title}</Typography>
          {news.shortDesc && <Typography color="text.secondary" mb={1}>{news.shortDesc}</Typography>}
          <Typography variant="body1" mb={2}>{news.content || news.description}</Typography>
          <Box mt={2} color="text.secondary">
            Đăng ngày: {news.createdAt ? dayjs(news.createdAt).format('DD/MM/YYYY HH:mm') : '---'}
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default NewsDetail; 