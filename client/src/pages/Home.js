import React, { useEffect, useState } from 'react';
import { Container, Box, Typography, Card, CardMedia, CardContent, Button, Stack } from '@mui/material';
import axios from 'axios';
import ProductList from './ProductList';
import Marquee from '../components/Marquee';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ProductCard from '../components/ProductCard';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';

const Home = () => {
  const [banners, setBanners] = useState([]);
  const [current, setCurrent] = useState(0);
  const [currentImg, setCurrentImg] = useState(0);
  // Helper: lấy tỉ lệ ảnh đầu tiên
  const [imgRatio, setImgRatio] = useState(0.4); // mặc định 21:9
  const [featured, setFeatured] = useState([]);
  const [bestSeller, setBestSeller] = useState([]);
  const [events, setEvents] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [news, setNews] = useState([]); // nếu có news
  const [brands, setBrands] = useState([]);
  const theme = useTheme();
  const navigate = useNavigate();

  // State cho slider logo thương hiệu
  const [brandCurrent, setBrandCurrent] = useState(0);

  // Số logo hiển thị cùng lúc
  const VISIBLE = 5;

  useEffect(() => {
    axios.get('/api/banners').then(res => {
      setBanners(res.data.filter(b => b.isActive && b.images && b.images.length > 0));
    });
  }, []);

  useEffect(() => {
    if (banners.length > 0) {
      const timer = setInterval(() => {
        setCurrent(c => (c + 1) % banners.length);
        setCurrentImg(0);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [banners]);

  useEffect(() => {
    if (banners.length > 0 && banners[current]?.images.length > 1) {
      const timer = setInterval(() => {
        setCurrentImg(i => (i + 1) % banners[current].images.length);
      }, 3000);
      return () => clearInterval(timer);
    }
  }, [banners, current]);

  useEffect(() => {
    if (banners.length > 0 && banners[0].images.length > 0) {
      const img = new window.Image();
      img.src = banners[0].images[0];
      img.onload = () => {
        setImgRatio(img.height / img.width);
      };
    }
  }, [banners]);

  useEffect(() => {
    axios.get('/api/products/featured/list').then(res => setFeatured(res.data));
    axios.get('/api/products/bestseller/list').then(res => setBestSeller(res.data));
    axios.get('/api/events').then(res => setEvents(res.data.filter(e => e.isActive)));
    axios.get('/api/coupons').then(res => setCoupons(res.data.filter(c => c.isActive)));
    // Nếu có news: axios.get('/api/news').then(res => setNews(res.data));
  }, []);

  useEffect(() => {
    axios.get('/api/brands').then(res => setBrands(res.data.filter(b => b.isActive)));
  }, []);

  // Auto chuyển logo thương hiệu mỗi 3s
  useEffect(() => {
    if (brands.length > 1) {
      const timer = setInterval(() => {
        setBrandCurrent(c => (c + 1) % brands.length);
      }, 3000);
      return () => clearInterval(timer);
    }
  }, [brands]);

  return (
    <Box>
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        {banners.length > 0 && (
          <Box sx={{
            position: 'relative',
            mb: 2,
            width: '100vw',
            left: '50%',
            right: '50%',
            marginLeft: '-50vw',
            marginRight: '-50vw',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            bgcolor: '#222',
            boxShadow: '0 8px 32px rgba(0,0,0,0.10)',
            borderRadius: 0,
            minHeight: 320,
            height: 440,
            overflow: 'hidden',
          }}>
            {/* Hiệu ứng nền mờ lấy từ ảnh banner */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100vw',
                height: 440,
                zIndex: 0,
                background: `url(${banners[current].images[currentImg]}) center center / cover no-repeat`,
                filter: 'blur(32px) brightness(0.7)',
                opacity: 0.7,
              }}
            />
            {/* Nút chuyển banner trái/phải */}
            <Box sx={{ position: 'absolute', top: '50%', left: 24, transform: 'translateY(-50%)', zIndex: 2 }}>
              <ArrowBackIosNewIcon
                sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', borderRadius: '50%', p: 1.5, cursor: 'pointer', fontSize: 44, '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' } }}
                onClick={e => { e.stopPropagation(); setCurrent(c => (c - 1 + banners.length) % banners.length); setCurrentImg(0); }}
              />
            </Box>
            <Box sx={{ position: 'absolute', top: '50%', right: 24, transform: 'translateY(-50%)', zIndex: 2 }}>
              <ArrowForwardIosIcon
                sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', borderRadius: '50%', p: 1.5, cursor: 'pointer', fontSize: 44, '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' } }}
                onClick={e => { e.stopPropagation(); setCurrent(c => (c + 1) % banners.length); setCurrentImg(0); }}
              />
            </Box>
            <a
              href={banners[current].link || '#'}
              rel="noopener noreferrer"
              style={{ display: 'flex', width: '100vw', height: '100%', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', position: 'relative', zIndex: 1 }}
              onClick={e => {
                if (banners[current].link) {
                  window.location.href = banners[current].link;
                  e.preventDefault();
                }
              }}
            >
              <img
                src={banners[current].images[currentImg]}
                alt="banner"
                style={{
                  width: '100%',
                  height: 440,
                  objectFit: 'contain',
                  display: 'block',
                  margin: '0 auto',
                  borderRadius: 0,
                  transition: 'transform 0.3s, box-shadow 0.3s',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.10)',
                  cursor: banners[current].link ? 'pointer' : 'default',
                  filter: 'brightness(1)',
                  background: 'transparent',
                }}
                onMouseOver={e => (e.currentTarget.style.filter = 'brightness(1.05)')}
                onMouseOut={e => (e.currentTarget.style.filter = 'brightness(1)')}
              />
            </a>
            {/* Chấm chuyển banner */}
            {banners.length > 1 && (
              <Box sx={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 1, zIndex: 2 }}>
                {banners.map((_, idx) => (
                  <Box
                    key={idx}
                    sx={{ width: 14, height: 14, borderRadius: '50%', bgcolor: idx === current ? 'primary.main' : 'grey.400', border: idx === current ? '2px solid #fff' : 'none', boxShadow: idx === current ? '0 0 4px #1976d2' : 'none', transition: 'all 0.3s', cursor: 'pointer' }}
                    onClick={e => { e.stopPropagation(); setCurrent(idx); setCurrentImg(0); }}
                  />
                ))}
              </Box>
            )}
          </Box>
        )}
        {/* Slider logo thương hiệu nhỏ dưới banner */}
        {/* Carousel logo center mode fix: luôn hiển thị tối đa 5 logo (2 trái, 1 giữa, 2 phải), index vòng tròn chuẩn, không lặp, không mất logo */}
        {brands.length > 0 && (
          <Box sx={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            py: 4,
            mb: 2,
            bgcolor: '#111',
            borderRadius: 3,
            boxShadow: 2,
            border: '3px solid #111',
            position: 'relative',
            minHeight: 180,
            overflow: 'hidden',
          }}>
            {/* Nút chuyển trái */}
            {brands.length > 1 && (
              <Box sx={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', zIndex: 2 }}>
                <ArrowBackIosNewIcon
                  sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: '#fff', borderRadius: '50%', p: 0.5, cursor: 'pointer', fontSize: 32, '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' } }}
                  onClick={e => { e.stopPropagation(); setBrandCurrent(c => (c - 1 + brands.length) % brands.length); }}
                />
              </Box>
            )}
            {/* Dải logo center mode fix */}
            <Box sx={{ width: '80%', overflow: 'hidden', position: 'relative', height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'transform 0.5s cubic-bezier(0.4,0,0.2,1)',
                  transform: 'translateX(0)',
                }}
              >
                {(() => {
                  const visible = Math.min(5, brands.length);
                  const center = Math.floor(visible / 2);
                  let items = [];
                  for (let i = 0; i < visible; i++) {
                    let offset = i - center;
                    let idx = (brandCurrent + offset + brands.length) % brands.length;
                    // Hiệu ứng scale/opacity
                    let scale = 1, opacity = 1, zIndex = 10;
                    if (offset === 0) { scale = 1.2; zIndex = 20; }
                    else if (Math.abs(offset) === 1) { scale = 0.9; opacity = 0.7; zIndex = 15; }
                    else if (Math.abs(offset) === 2) { scale = 0.7; opacity = 0.4; zIndex = 5; }
                    else { opacity = 0; }
                    items.push(
                      <Box
                        key={brands[idx]._id}
                        sx={{
                          minWidth: 160, maxWidth: 160, height: 100,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          cursor: 'pointer', borderRadius: 3,
                          border: offset === 0 ? '3px solid #fff' : '2px solid #444',
                          bgcolor: '#fff', boxShadow: '0 2px 8px #0002', mx: 1,
                          p: 2, transition: 'all 0.3s',
                          transform: `scale(${scale})`, opacity, zIndex,
                          filter: offset === 0 ? 'brightness(1)' : 'brightness(0.85)',
                          pointerEvents: opacity === 0 ? 'none' : 'auto',
                          '&:hover': { boxShadow: '0 4px 16px #1976d233', border: '3px solid #1976d2', bgcolor: '#f0f7ff' },
                        }}
                        onClick={() => navigate(`/brands/${brands[idx]._id}`)}
                      >
                        <img
                          src={brands[idx].logo}
                          alt={brands[idx].name}
                          style={{ maxHeight: 70, maxWidth: 120, objectFit: 'contain', display: 'block', margin: '0 auto', background: '#fff' }}
                        />
                      </Box>
                    );
                  }
                  return items;
                })()}
              </Box>
            </Box>
            {/* Nút chuyển phải */}
            {brands.length > 1 && (
              <Box sx={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', zIndex: 2 }}>
                <ArrowForwardIosIcon
                  sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: '#fff', borderRadius: '50%', p: 0.5, cursor: 'pointer', fontSize: 32, '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' } }}
                  onClick={e => { e.stopPropagation(); setBrandCurrent(c => (c + 1) % brands.length); }}
                />
              </Box>
            )}
            {/* Dots chuyển logo */}
            {brands.length > 1 && (
              <Box sx={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 0.5, zIndex: 2 }}>
                {brands.map((_, idx) => (
                  <Box
                    key={idx}
                    sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: idx === brandCurrent ? 'primary.main' : 'grey.700', border: idx === brandCurrent ? '2px solid #fff' : 'none', boxShadow: idx === brandCurrent ? '0 0 4px #1976d2' : 'none', transition: 'all 0.3s', cursor: 'pointer' }}
                    onClick={e => { e.stopPropagation(); setBrandCurrent(idx); }}
                  />
                ))}
              </Box>
            )}
          </Box>
        )}
        {/* Sản phẩm nổi bật */}
        <Box sx={{ width: '100%', mt: 4, mb: 2 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2} px={2}>
            <Typography variant="h5" fontWeight={700} color="primary">Sản phẩm nổi bật</Typography>
            <Button variant="outlined" onClick={() => navigate('/products?featured=1')}>Xem tất cả</Button>
          </Stack>
          <Box sx={{ display: 'flex', overflowX: 'auto', gap: 2, px: 2 }}>
            {featured.map(product => (
              <Box key={product._id} sx={{ minWidth: 260, maxWidth: 280, flex: '0 0 auto' }}>
                <ProductCard product={product} onAddToCart={() => {}} onViewDetail={() => navigate(`/products/${product._id}`)} />
              </Box>
            ))}
            {featured.length === 0 && <Typography sx={{ color: 'gray', p: 2 }}>Chưa có sản phẩm nổi bật</Typography>}
          </Box>
        </Box>
        {/* Sản phẩm bán chạy */}
        <Box sx={{ width: '100%', mt: 4, mb: 2 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2} px={2}>
            <Typography variant="h5" fontWeight={700} color="secondary">Sản phẩm bán chạy</Typography>
            <Button variant="outlined" onClick={() => navigate('/products?bestseller=1')}>Xem tất cả</Button>
          </Stack>
          <Box sx={{ display: 'flex', overflowX: 'auto', gap: 2, px: 2 }}>
            {bestSeller.map(product => (
              <Box key={product._id} sx={{ minWidth: 260, maxWidth: 280, flex: '0 0 auto' }}>
                <ProductCard product={product} onAddToCart={() => {}} onViewDetail={() => navigate(`/products/${product._id}`)} />
              </Box>
            ))}
            {bestSeller.length === 0 && <Typography sx={{ color: 'gray', p: 2 }}>Chưa có sản phẩm bán chạy</Typography>}
          </Box>
        </Box>
        {/* Tin tức công nghệ */}
        {/* Nếu có news, thêm khu vực này */}
        {news.length > 0 && (
          <Box sx={{ mt: 4, mb: 2 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2} px={2}>
              <Typography variant="h5" fontWeight={700}>Tin tức công nghệ</Typography>
              <Button variant="text" onClick={() => navigate('/news')}>Xem tất cả</Button>
            </Stack>
            <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', px: 2 }}>
              {news.slice(0, 4).map(article => (
                <Card key={article._id} sx={{ minWidth: 320, maxWidth: 360, flex: '0 0 auto', cursor: 'pointer' }} onClick={() => navigate(`/news/${article._id}`)}>
                  <CardMedia component="img" height="100" image={article.image} alt={article.title} sx={{ objectFit: 'cover' }} />
                  <CardContent>
                    <Typography fontWeight={700} noWrap>{article.title}</Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>{article.shortDesc || article.description}</Typography>
              </CardContent>
            </Card>
              ))}
            </Box>
          </Box>
        )}
        <Box sx={{ mt: 6 }}>
          <ProductList />
        </Box>
        {/* Sự kiện khuyến mãi */}
        <Box sx={{ mt: 8, mb: 2 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2} px={2}>
            <Typography variant="h5" fontWeight={700}>Sự kiện khuyến mãi</Typography>
            <Button variant="text" onClick={() => navigate('/events')}>Xem tất cả</Button>
          </Stack>
          <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', px: 2 }}>
            {events.slice(0, 4).map(event => (
              <Card key={event._id} sx={{ minWidth: 280, maxWidth: 320, flex: '0 0 auto', cursor: 'pointer' }} onClick={() => navigate(`/events/${event._id}`)}>
                <CardMedia component="img" height="120" image={event.banner || (event.images && event.images[0])} alt={event.name} sx={{ objectFit: 'cover' }} />
                <CardContent>
                  <Typography fontWeight={700} noWrap>{event.name}</Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>{event.shortDesc || event.description}</Typography>
                </CardContent>
              </Card>
            ))}
            {events.length === 0 && <Typography sx={{ color: 'gray', p: 2 }}>Chưa có sự kiện</Typography>}
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Home; 