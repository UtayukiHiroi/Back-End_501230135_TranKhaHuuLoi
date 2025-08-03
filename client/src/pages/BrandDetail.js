import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Box, Typography, Avatar, Grid, Card, CardContent, CardMedia, Button } from '@mui/material';
import axios from 'axios';

const BrandDetail = () => {
  const { id } = useParams();
  const [brand, setBrand] = useState(null);
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`/api/brands/${id}`).then(res => setBrand(res.data));
    axios.get('/api/products').then(res => {
      setProducts(res.data.filter(p => p.specs && (p.specs.brand === id || p.specs.brand === (brand?.name || ''))));
    });
  }, [id, brand?.name]);

  if (!brand) return <Container sx={{ py: 8 }}><Typography>Đang tải thông tin thương hiệu...</Typography></Container>;

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 4 }}>
        <Avatar src={brand.logo} alt={brand.name} sx={{ width: 100, height: 100, bgcolor: '#fff', border: '3px solid #111', p: 1 }} />
        <Box>
          <Typography variant="h4" fontWeight={700}>{brand.name}</Typography>
          <Typography variant="body1" color="text.secondary">{brand.description}</Typography>
        </Box>
      </Box>
      <Typography variant="h5" fontWeight={600} mb={2}>Sản phẩm của {brand.name}</Typography>
      <Grid container spacing={3}>
        {products.length > 0 ? products.map(product => (
          <Grid item xs={12} sm={6} md={4} key={product._id}>
            <Card sx={{ cursor: 'pointer', height: '100%' }} onClick={() => navigate(`/products/${product._id}`)}>
              <CardMedia component="img" height="120" image={product.image} alt={product.name} sx={{ objectFit: 'cover' }} />
              <CardContent>
                <Typography fontWeight={700} noWrap>{product.name}</Typography>
                <Typography variant="body2" color="text.secondary" noWrap>{product.description}</Typography>
                <Typography color="primary" fontWeight={600}>{product.price?.toLocaleString()} VNĐ</Typography>
              </CardContent>
            </Card>
          </Grid>
        )) : (
          <Grid item xs={12}><Typography color="text.secondary">Chưa có sản phẩm nào cho thương hiệu này.</Typography></Grid>
        )}
      </Grid>
    </Container>
  );
};

export default BrandDetail; 