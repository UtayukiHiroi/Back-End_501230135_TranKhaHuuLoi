import React, { useEffect, useState } from 'react';
import { Box, TextField, Typography, Divider, MenuItem, Select, InputAdornment, Stack, Button, Checkbox, FormControlLabel } from '@mui/material';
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

const SidebarProductFilter = ({ setSearch, setCategory, search, category, filter, setFilter, brands }) => {
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    axios.get('/api/categories').then(res => setCategories(res.data));
  }, []);
  // Đảm bảo filter luôn có giá trị mặc định để tránh lỗi undefined
  const safeFilter = {
    priceMin: filter?.priceMin ?? '',
    priceMax: filter?.priceMax ?? '',
    brand: filter?.brand ?? 'all',
    inStock: filter?.inStock ?? false,
    hasCoupon: filter?.hasCoupon ?? false,
    sort: filter?.sort ?? 'newest',
    ...filter
  };
  return (
    <Box sx={{ width: 320, minWidth: 220, bgcolor: '#f8fafc', borderRadius: 3, boxShadow: 2, p: 2, mr: 3, height: 'fit-content', position: 'sticky', top: 32 }}>
      <Typography variant="h6" fontWeight={700} mb={2} color="primary">Bộ lọc sản phẩm</Typography>
      <TextField
        label="Tìm kiếm sản phẩm"
        value={search}
        onChange={e => setSearch(e.target.value)}
        fullWidth
        size="small"
        sx={{ mb: 2, bgcolor: '#fff', borderRadius: 1 }}
        InputProps={{ startAdornment: <InputAdornment position="start">🔍</InputAdornment> }}
      />
      <Select
        value={category}
        onChange={e => setCategory(e.target.value)}
        fullWidth
        size="small"
        sx={{ mb: 2, bgcolor: '#fff', borderRadius: 1 }}
      >
        <MenuItem value="all">Tất cả danh mục</MenuItem>
        {categories.map(cat => (
          <MenuItem key={cat._id} value={cat._id}>{cat.name}</MenuItem>
        ))}
      </Select>
      <Divider sx={{ mb: 2 }} />
      <Typography fontWeight={600} mb={1}>Khoảng giá</Typography>
      <Stack direction="row" spacing={1} mb={1}>
        <TextField
          label="Từ"
          type="number"
          size="small"
          value={safeFilter.priceMin}
          onChange={e => setFilter(f => ({ ...f, priceMin: e.target.value }))}
          sx={{ bgcolor: '#fff', borderRadius: 1, width: 100 }}
        />
        <TextField
          label="Đến"
          type="number"
          size="small"
          value={safeFilter.priceMax}
          onChange={e => setFilter(f => ({ ...f, priceMax: e.target.value }))}
          sx={{ bgcolor: '#fff', borderRadius: 1, width: 100 }}
        />
      </Stack>
      <Stack direction="row" spacing={1} mb={2}>
        {priceSteps.map(step => (
          <Button
            key={step.label}
            variant="outlined"
            size="small"
            sx={{ borderRadius: 2, minWidth: 0, px: 1, fontSize: 12, bgcolor: safeFilter.priceMin == step.min && safeFilter.priceMax == step.max ? '#1976d2' : '#fff', color: safeFilter.priceMin == step.min && safeFilter.priceMax == step.max ? '#fff' : '#1976d2', borderColor: '#1976d2', '&:hover': { bgcolor: '#e3eafc' } }}
            onClick={() => setFilter(f => ({ ...f, priceMin: step.min, priceMax: step.max }))}
          >
            {step.label}
          </Button>
        ))}
      </Stack>
      <Divider sx={{ mb: 2 }} />
      <Typography fontWeight={600} mb={1}>Hãng</Typography>
      <Select
        value={safeFilter.brand || 'all'}
        onChange={e => setFilter(f => ({ ...f, brand: e.target.value }))}
        fullWidth
        size="small"
        sx={{ mb: 2, bgcolor: '#fff', borderRadius: 1 }}
      >
        <MenuItem value="all">Tất cả hãng</MenuItem>
        {brands.map(b => (
          <MenuItem key={b} value={b}>{b}</MenuItem>
        ))}
      </Select>
      <FormControlLabel
        control={<Checkbox checked={safeFilter.inStock} onChange={e => setFilter(f => ({ ...f, inStock: e.target.checked }))} />}
        label="Chỉ còn hàng"
        sx={{ mb: 1 }}
      />
      <FormControlLabel
        control={<Checkbox checked={safeFilter.hasCoupon} onChange={e => setFilter(f => ({ ...f, hasCoupon: e.target.checked }))} />}
        label="Có khuyến mãi"
        sx={{ mb: 2 }}
      />
      <Divider sx={{ mb: 2 }} />
      <Typography fontWeight={600} mb={1}>Sắp xếp</Typography>
      <Select
        value={safeFilter.sort || 'newest'}
        onChange={e => setFilter(f => ({ ...f, sort: e.target.value }))}
        fullWidth
        size="small"
        sx={{ mb: 2, bgcolor: '#fff', borderRadius: 1 }}
      >
        {sortOptions.map(opt => (
          <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
        ))}
      </Select>
    </Box>
  );
};

export default SidebarProductFilter; 