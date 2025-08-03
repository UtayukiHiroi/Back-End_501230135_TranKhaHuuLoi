import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Typography, Card, CardMedia, CardContent, Button } from '@mui/material';
import axios from 'axios';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    axios.get(`/api/products/${id}`)
      .then(res => setProduct(res.data))
      .catch(() => setProduct(null));
  }, [id]);

  const handleAddToCart = () => {
    const stored = JSON.parse(localStorage.getItem('cart') || '[]');
    const exists = stored.find(item => item._id === product._id);
    let newCart;
    if (exists) {
      newCart = stored.map(item => item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item);
    } else {
      newCart = [...stored, { ...product, quantity: 1 }];
    }
    localStorage.setItem('cart', JSON.stringify(newCart));
    alert('Đã thêm vào giỏ hàng!');
  };

  if (!product) return <Container sx={{ mt: 8 }}><Typography>Không tìm thấy sản phẩm</Typography></Container>;

  return (
    <Container sx={{ mt: 8 }}>
      <Card>
        <CardMedia
          component="img"
          height="300"
          image={product.image || 'https://via.placeholder.com/400x300?text=Laptop'}
          alt={product.name}
        />
        <CardContent>
          <Typography variant="h5">{product.name}</Typography>
          <Typography color="text.secondary">{product.price.toLocaleString()} VNĐ</Typography>
          <Typography sx={{ mt: 2 }}>{product.description}</Typography>
          <Button variant="contained" color="primary" sx={{ mt: 2 }} onClick={handleAddToCart}>
            Thêm vào giỏ hàng
          </Button>
        </CardContent>
      </Card>
    </Container>
  );
};

export default ProductDetail; 