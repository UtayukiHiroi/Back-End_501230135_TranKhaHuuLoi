import React, { useEffect, useState } from 'react';
import { Box, TextField, MenuItem, Select, InputAdornment, Stack, Button, Checkbox, FormControlLabel, Divider } from '@mui/material';
import axios from 'axios';

const priceSteps = [
  { label: 'Dưới 5 triệu', min: 0, max: 5000000 },
  { label: '5-10 triệu', min: 5000000, max: 10000000 },
  { label: '10-20 triệu', min: 10000000, max: 20000000 },
  { label: 'Trên 20 triệu', min: 20000000, max: 1e9 }
];

const sortOptions = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price_asc', label: 'Giá tăng dần' },
  { value: 'price_desc', label: 'Giá giảm dần' },
  { value: 'rating', label: 'Đánh giá cao' },
];

const HorizontalProductFilter = ({ setSearch, setCategory, search, category, filter, setFilter, brands, products }) => {
  const [categories, setCategories] = useState([]);
  // Lấy specs động từ products
  const cpus = Array.from(new Set(products.map(p => p.specs?.cpu).filter(Boolean)));
  const rams = Array.from(new Set(products.map(p => p.specs?.ram).filter(Boolean)));
  const ssds = Array.from(new Set(products.map(p => p.specs?.storage).filter(Boolean)));
  const vgas = Array.from(new Set(products.map(p => p.specs?.gpu).filter(Boolean)));
  const screens = Array.from(new Set(products.map(p => p.specs?.screen).filter(Boolean)));
  useEffect(() => {
    axios.get('/api/categories').then(res => setCategories(res.data));
  }, []);
  const safeFilter = {
    priceMin: filter?.priceMin ?? '',
    priceMax: filter?.priceMax ?? '',
    brand: filter?.brand ?? 'all',
    cpu: filter?.cpu ?? 'all',
    ram: filter?.ram ?? 'all',
    ssd: filter?.ssd ?? 'all',
    vga: filter?.vga ?? 'all',
    screen: filter?.screen ?? 'all',
    inStock: filter?.inStock ?? false,
    hasCoupon: filter?.hasCoupon ?? false,
    sort: filter?.sort ?? 'newest',
    ...filter
  };
  return (
    <Box sx={{ width: '100%', bgcolor: '#f8fafc', borderRadius: 3, boxShadow: 2, p: 2, mb: 3 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center" flexWrap="wrap">
        <TextField label="Tìm kiếm sản phẩm" value={search} onChange={e => setSearch(e.target.value)} size="small" sx={{ bgcolor: '#fff', borderRadius: 1, minWidth: 180 }} InputProps={{ startAdornment: <InputAdornment position="start">🔍</InputAdornment> }} />
        <Select value={category} onChange={e => setCategory(e.target.value)} size="small" sx={{ bgcolor: '#fff', borderRadius: 1, minWidth: 150 }}>
          <MenuItem value="all">Tất cả danh mục</MenuItem>
          {categories.map(cat => (<MenuItem key={cat._id} value={cat._id}>{cat.name}</MenuItem>))}
        </Select>
        <TextField label="Từ" type="number" size="small" value={safeFilter.priceMin} onChange={e => setFilter(f => ({ ...f, priceMin: e.target.value }))} sx={{ bgcolor: '#fff', borderRadius: 1, width: 90 }} />
        <TextField label="Đến" type="number" size="small" value={safeFilter.priceMax} onChange={e => setFilter(f => ({ ...f, priceMax: e.target.value }))} sx={{ bgcolor: '#fff', borderRadius: 1, width: 90 }} />
        <Select value={safeFilter.brand || 'all'} onChange={e => setFilter(f => ({ ...f, brand: e.target.value }))} size="small" sx={{ bgcolor: '#fff', borderRadius: 1, minWidth: 120 }}>
          <MenuItem value="all">Tất cả hãng</MenuItem>
          {brands.map(b => (<MenuItem key={b} value={b}>{b}</MenuItem>))}
        </Select>
        <Select value={safeFilter.cpu || 'all'} onChange={e => setFilter(f => ({ ...f, cpu: e.target.value }))} size="small" sx={{ bgcolor: '#fff', borderRadius: 1, minWidth: 120 }}>
          <MenuItem value="all">CPU</MenuItem>
          {cpus.map(cpu => (<MenuItem key={cpu} value={cpu}>{cpu}</MenuItem>))}
        </Select>
        <Select value={safeFilter.ram || 'all'} onChange={e => setFilter(f => ({ ...f, ram: e.target.value }))} size="small" sx={{ bgcolor: '#fff', borderRadius: 1, minWidth: 100 }}>
          <MenuItem value="all">RAM</MenuItem>
          {rams.map(ram => (<MenuItem key={ram} value={ram}>{ram}</MenuItem>))}
        </Select>
        <Select value={safeFilter.ssd || 'all'} onChange={e => setFilter(f => ({ ...f, ssd: e.target.value }))} size="small" sx={{ bgcolor: '#fff', borderRadius: 1, minWidth: 100 }}>
          <MenuItem value="all">SSD</MenuItem>
          {ssds.map(ssd => (<MenuItem key={ssd} value={ssd}>{ssd}</MenuItem>))}
        </Select>
        <Select value={safeFilter.vga || 'all'} onChange={e => setFilter(f => ({ ...f, vga: e.target.value }))} size="small" sx={{ bgcolor: '#fff', borderRadius: 1, minWidth: 120 }}>
          <MenuItem value="all">VGA</MenuItem>
          {vgas.map(vga => (<MenuItem key={vga} value={vga}>{vga}</MenuItem>))}
        </Select>
        <Select value={safeFilter.screen || 'all'} onChange={e => setFilter(f => ({ ...f, screen: e.target.value }))} size="small" sx={{ bgcolor: '#fff', borderRadius: 1, minWidth: 120 }}>
          <MenuItem value="all">Kích thước màn hình</MenuItem>
          {screens.map(screen => (<MenuItem key={screen} value={screen}>{screen}</MenuItem>))}
        </Select>
        <FormControlLabel control={<Checkbox checked={safeFilter.inStock} onChange={e => setFilter(f => ({ ...f, inStock: e.target.checked }))} />} label="Còn hàng" sx={{ ml: 1 }} />
        <FormControlLabel control={<Checkbox checked={safeFilter.hasCoupon} onChange={e => setFilter(f => ({ ...f, hasCoupon: e.target.checked }))} />} label="Khuyến mãi" />
        <Select value={safeFilter.sort || 'newest'} onChange={e => setFilter(f => ({ ...f, sort: e.target.value }))} size="small" sx={{ bgcolor: '#fff', borderRadius: 1, minWidth: 120 }}>
          <MenuItem value="newest">Mới nhất</MenuItem>
          <MenuItem value="featured">Nổi bật</MenuItem>
          <MenuItem value="name_asc">Tên từ A-Z</MenuItem>
          <MenuItem value="name_desc">Tên từ Z-A</MenuItem>
          <MenuItem value="price_asc">Giá tăng dần</MenuItem>
          <MenuItem value="price_desc">Giá giảm dần</MenuItem>
          <MenuItem value="rating">Đánh giá cao</MenuItem>
        </Select>
        <Button variant="outlined" color="error" size="small" sx={{ borderRadius: 2, minWidth: 0, px: 2, fontWeight: 600, ml: 1 }} onClick={() => {
          setSearch('');
          setCategory('all');
          setFilter({ priceMin: '', priceMax: '', brand: 'all', cpu: 'all', ram: 'all', ssd: 'all', vga: 'all', screen: 'all', inStock: false, hasCoupon: false, sort: 'newest' });
        }}>Bỏ lựa chọn</Button>
      </Stack>
    </Box>
  );
};

export default HorizontalProductFilter; 