import React, { useEffect, useState } from 'react';
import { Container, Grid, Card, CardContent, CardMedia, Typography, Button, Box, Stack, Pagination } from '@mui/material';
import HorizontalProductFilter from '../components/HorizontalProductFilter';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import ProductCard from '../components/ProductCard';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [filter, setFilter] = useState({ priceMin: '', priceMax: '', brand: 'all', inStock: false, hasCoupon: false, sort: 'newest' });
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [loading, setLoading] = useState(false);
  // Lấy danh sách brand động từ products
  const brands = Array.from(new Set(products.map(p => p.specs?.brand).filter(Boolean)));
  const navigate = useNavigate();
  const location = useLocation();

  // Lấy category từ query param
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category') || 'all';
    const featured = params.get('featured');
    const bestseller = params.get('bestseller');
    setCategory(cat);
    fetchProducts(cat, featured, bestseller);
    // eslint-disable-next-line
  }, [location.search]);

  const fetchProducts = async (cat, featured, bestseller) => {
    setLoading(true);
    let url = '/api/products?';
    if (cat && cat !== 'all') url += `category=${cat}&`;
    if (featured) url = '/api/products/featured/list';
    if (bestseller) url = '/api/products/bestseller/list';
    const res = await axios.get(url);
    setProducts(res.data);
    setLoading(false);
  };

  // Khi chọn danh mục từ bộ lọc ngang
  const handleSetCategory = (cat) => {
    navigate(`/products?category=${cat}`);
  };

  // Filter nâng cao
  const filteredProducts = products.filter(p => {
    const matchName = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === 'all' || (p.category && (p.category._id === category || p.category === category));
    const matchBrand = !filter.brand || filter.brand === 'all' || (p.specs && p.specs.brand === filter.brand);
    const matchCPU = !filter.cpu || filter.cpu === 'all' || (p.specs && p.specs.cpu === filter.cpu);
    const matchRAM = !filter.ram || filter.ram === 'all' || (p.specs && p.specs.ram === filter.ram);
    const matchSSD = !filter.ssd || filter.ssd === 'all' || (p.specs && p.specs.storage === filter.ssd);
    const matchVGA = !filter.vga || filter.vga === 'all' || (p.specs && p.specs.gpu === filter.vga);
    const matchScreen = !filter.screen || filter.screen === 'all' || (p.specs && p.specs.screen === filter.screen);
    const price = Number(p.price) || 0;
    const matchPriceMin = !filter.priceMin || price >= Number(filter.priceMin);
    const matchPriceMax = !filter.priceMax || price <= Number(filter.priceMax);
    const matchStock = !filter.inStock || p.isAvailable;
    const matchCoupon = !filter.hasCoupon || (p.coupons && p.coupons.length > 0);
    return matchName && matchCategory && matchBrand && matchCPU && matchRAM && matchSSD && matchVGA && matchScreen && matchPriceMin && matchPriceMax && matchStock && matchCoupon;
  });
  // Sort
  let sortedProducts = [...filteredProducts];
  if (filter.sort === 'price_asc') sortedProducts.sort((a, b) => (a.price || 0) - (b.price || 0));
  else if (filter.sort === 'price_desc') sortedProducts.sort((a, b) => (b.price || 0) - (a.price || 0));
  else if (filter.sort === 'rating') sortedProducts.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  else sortedProducts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const totalPage = Math.ceil(sortedProducts.length / pageSize) || 1;
  const pagedProducts = sortedProducts.slice((page - 1) * pageSize, page * pageSize);
  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
      navigate('/login');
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
  };
  return (
    <Box sx={{ width: '100%', mt: 8, mb: 10 }}>
      <HorizontalProductFilter
        setSearch={setSearch}
        setCategory={handleSetCategory}
        search={search}
        category={category}
        filter={filter}
        setFilter={setFilter}
        brands={brands}
        products={products}
      />
      <Container maxWidth={false} sx={{ px: { xs: 0, md: 2 } }}>
        <Typography variant="h4" fontWeight={700} mb={4} color="primary">Danh sách sản phẩm</Typography>
        <Grid container spacing={3}>
          {pagedProducts.map(product => (
            <Grid item xs={12} sm={6} md={4} lg={3} xl={2} key={product._id} display="flex" justifyContent="center">
              <ProductCard
                product={product}
                onAddToCart={handleAddToCart}
                onViewDetail={() => navigate(`/products/${product._id}`)}
              />
            </Grid>
          ))}
        </Grid>
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination
            count={totalPage}
            page={page}
            onChange={(_, v) => setPage(v)}
            color="primary"
            shape="rounded"
            size="large"
            showFirstButton
            showLastButton
          />
        </Box>
      </Container>
    </Box>
  );
};

export default ProductList; 