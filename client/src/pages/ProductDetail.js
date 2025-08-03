import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Typography, Card, CardContent, CardMedia, Box, Button, Stack, Divider, Rating, TextField, Alert } from '@mui/material';
import axios from 'axios';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [myReview, setMyReview] = useState({ rating: 0, comment: '' });
  const [reviewMsg, setReviewMsg] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchProduct();
    fetchReviews();
    // Bỏ checkCanReview, ai đăng nhập cũng gửi được đánh giá
    // eslint-disable-next-line
  }, [id]);

  const fetchProduct = async () => {
    const res = await axios.get(`/api/products/${id}`);
    setProduct(res.data);
  };

  const fetchReviews = async () => {
    const res = await axios.get(`/api/comments/product/${id}`);
    setReviews(res.data);
  };

  const handleReviewSubmit = async e => {
    e.preventDefault();
    setSubmitting(true);
    setReviewMsg('');
    setReviewError('');
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/comments/product/${id}`, {
        content: myReview.comment,
        rating: myReview.rating
      }, { headers: { Authorization: `Bearer ${token}` } });
      setReviewMsg('Đã gửi đánh giá, chờ duyệt!');
      setMyReview({ rating: 0, comment: '' });
      fetchReviews();
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Lỗi gửi đánh giá');
    }
    setSubmitting(false);
  };

  const handleAddToCart = () => {
    if (!user) {
      window.location.href = '/login';
      return;
    }
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const idx = cart.findIndex(item => item._id === product._id);
    if (idx > -1) {
      cart[idx].quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    alert('Đã thêm sản phẩm vào giỏ hàng!');
  };

  if (!product) return <Container sx={{ mt: 8 }}><Typography>Đang tải...</Typography></Container>;

  return (
    <Container sx={{ mt: 8, mb: 10 }}>
      <Card sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, boxShadow: 4, borderRadius: 4, p: 3, alignItems: 'flex-start', gap: 4 }}>
        {/* Cột trái: Ảnh sản phẩm */}
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 320 }}>
          <CardMedia
            component="img"
            image={product.image && product.image.startsWith('/uploads') ? product.image : product.image}
            alt={product.name}
            sx={{ width: { xs: '100%', md: 340 }, height: 320, objectFit: 'contain', bgcolor: '#f5f5f5', borderRadius: 3 }}
          />
        </Box>
        {/* Cột phải: Thông tin ngắn gọn */}
        <Box sx={{ flex: 2, minWidth: 320 }}>
          <Typography variant="h4" fontWeight={700} color="primary" gutterBottom>{product.name}</Typography>
          {/* Hiển thị giá sale/gốc + badge giảm giá */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
            {product.priceSale && product.priceOriginal && product.priceOriginal > product.priceSale ? (
              <>
                <Typography variant="h5" color="error" fontWeight={700}>{product.priceSale?.toLocaleString()} VNĐ</Typography>
                <Typography variant="body1" color="text.secondary" sx={{ textDecoration: 'line-through', fontSize: 18 }}>{product.priceOriginal?.toLocaleString()} VNĐ</Typography>
                <Box sx={{ bgcolor: 'error.main', color: '#fff', px: 1.2, py: 0.5, borderRadius: 2, fontWeight: 700, fontSize: 15, boxShadow: 2 }}>
                  -{Math.round(100 - (product.priceSale / product.priceOriginal) * 100)}%
                </Box>
              </>
            ) : (
              <Typography variant="h5" color="primary" fontWeight={700}>{product.price?.toLocaleString()} VNĐ</Typography>
            )}
          </Box>
          {product.promotion && <Typography color="error" fontWeight={600} mb={1}>Khuyến mãi: {product.promotion}</Typography>}
          {product.gifts && <Typography color="success.main" fontWeight={600} mb={1}>Quà tặng: {product.gifts}</Typography>}
          {product.warranty && <Typography color="info.main" fontWeight={600} mb={1}>Bảo hành: {product.warranty}</Typography>}
          {product.coupons && product.coupons.length > 0 && (
            <Box mb={1}>
              <Typography fontWeight={600} mb={1}>Coupon áp dụng:</Typography>
              {product.coupons.map((c, idx) => (
                <Button key={idx} variant="outlined" size="small" sx={{ mr: 1, mb: 1 }}>{c.code || c}</Button>
              ))}
            </Box>
          )}
          <Button variant="contained" color="primary" size="large" sx={{ mt: 2 }} onClick={handleAddToCart}>Thêm vào giỏ hàng</Button>
        </Box>
      </Card>
      {/* Thông số kỹ thuật trong Card, mô tả chi tiết nằm dưới */}
      <Card sx={{ mt: 4, p: 3, borderRadius: 3, boxShadow: 2, maxWidth: 900, mx: 'auto' }}>
        <Typography variant="h6" fontWeight={600} mb={1}>Thông số kỹ thuật</Typography>
        <Stack spacing={1}>
          {product.specs && Object.entries(product.specs).map(([k, v]) => v && (
            <Typography key={k}><b>{k === 'brand' ? 'Thương hiệu' : k.charAt(0).toUpperCase() + k.slice(1)}:</b> {v}</Typography>
          ))}
        </Stack>
      </Card>
      {/* Khu vực đánh giá/bình luận giữ nguyên, chỉ cần bỏ check canReview */}
      <Divider sx={{ my: 4 }} />
      <Box mb={2}>
        <Typography variant="h6" fontWeight={600} mb={1}>Đánh giá & Bình luận</Typography>
        {/* Trung bình sao, tổng số đánh giá */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Rating value={product.rating || 0} precision={0.1} readOnly />
          <Typography color="text.secondary">({product.numReviews || 0} đánh giá)</Typography>
        </Box>
        <Stack spacing={2} mb={2}>
          {reviews.length === 0 && <Typography color="text.secondary">Chưa có đánh giá nào.</Typography>}
          {reviews.map((r, idx) => (
            <Box key={idx} sx={{ bgcolor: '#f8fafc', p: 2, borderRadius: 2, boxShadow: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography fontWeight={700}>{r.user?.name || 'Ẩn danh'}</Typography>
                <Rating value={r.rating} readOnly size="small" />
                <Typography color="text.secondary" fontSize={13}>{new Date(r.createdAt).toLocaleDateString()}</Typography>
              </Box>
              <Typography sx={{ mt: 1 }}>{r.content}</Typography>
            </Box>
          ))}
        </Stack>
        {/* Form gửi đánh giá */}
        {user && (
          <Box component="form" onSubmit={handleReviewSubmit} sx={{ bgcolor: '#f5faff', p: 2, borderRadius: 2, boxShadow: 1 }}>
            <Typography fontWeight={600} mb={1}>Gửi đánh giá của bạn</Typography>
            <Rating value={myReview.rating} onChange={(_, v) => setMyReview(r => ({ ...r, rating: v }))} required />
            <TextField
              label="Nội dung đánh giá"
              value={myReview.comment}
              onChange={e => setMyReview(r => ({ ...r, comment: e.target.value }))}
              fullWidth
              multiline
              minRows={2}
              sx={{ my: 1 }}
            />
            {reviewMsg && <Alert severity="success" sx={{ mb: 1 }}>{reviewMsg}</Alert>}
            {reviewError && <Alert severity="error" sx={{ mb: 1 }}>{reviewError}</Alert>}
            <Button type="submit" variant="contained" disabled={submitting || !myReview.rating}>Gửi đánh giá</Button>
          </Box>
        )}
        {!user && (
          <Alert severity="info" sx={{ mt: 2 }}>Vui lòng đăng nhập để đánh giá sản phẩm.</Alert>
        )}
      </Box>
      {/* Mô tả chi tiết nếu có */}
      {product.description && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" fontWeight={600} mb={1}>Mô tả chi tiết</Typography>
          <Typography>{product.description}</Typography>
        </Box>
      )}
    </Container>
  );
};

export default ProductDetail; 