import React, { useEffect, useState } from 'react';
import { Container, Typography, Button, Table, TableHead, TableRow, TableCell, TableBody, Dialog, DialogTitle, DialogContent, TextField, Card, CardContent, Box, Stack, Avatar, Autocomplete, Chip, TableContainer, Paper, Checkbox, Rating, Alert } from '@mui/material';
import axios from 'axios';
import { DialogActions } from '@mui/material';
import moment from 'moment';
import InventoryIcon from '@mui/icons-material/Inventory';
import SidebarProductList from '../../components/SidebarProductList';

const ProductAdmin = () => {
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  const defaultSpecs = { brand: '', model: '', cpu: '', ram: '', storage: '', gpu: '', screen: '', os: '', battery: '', weight: '', warranty: '', other: '' };
  const [form, setForm] = useState({
    name: '', description: '', price: '', priceOriginal: '', priceSale: '', promotion: '', quantity: '', isAvailable: true, image: '', images: [], specs: { ...defaultSpecs }
  });
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [imagesFiles, setImagesFiles] = useState([]);
  const [imagesPreview, setImagesPreview] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [brands, setBrands] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewMsg, setReviewMsg] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchCoupons();
    fetchBrands();
  }, []);

  const fetchProducts = () => {
    axios.get('/api/products').then(res => setProducts(res.data));
  };

  const fetchCoupons = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('/api/coupons', { headers: { Authorization: `Bearer ${token}` } });
    setCoupons(res.data.filter(c => c.isActive));
  };

  const fetchBrands = async () => {
    const res = await axios.get('/api/brands');
    setBrands(res.data.filter(b => b.isActive));
  };

  const handleEdit = (product) => {
    setEditing(product._id);
    setForm({
      ...product,
      priceOriginal: product.priceOriginal || '',
      priceSale: product.priceSale || '',
      promotion: product.promotion || '',
      quantity: product.quantity || '',
      isAvailable: product.isAvailable !== undefined ? product.isAvailable : true,
      images: product.images || [],
      specs: { ...defaultSpecs, ...product.specs },
      coupons: product.coupons ? product.coupons.map(c => (typeof c === 'string' ? c : c._id)) : []
    });
    setPreview(product.image || '');
    setFile(null);
    setImagesFiles([]);
    setImagesPreview(product.images || []);
    setOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xác nhận xóa sản phẩm?')) return;
    const token = localStorage.getItem('token');
    await axios.delete(`/api/products/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    fetchProducts();
  };

  const handleAdd = () => {
    setEditing(null);
    setForm({ name: '', description: '', price: '', priceOriginal: '', priceSale: '', promotion: '', quantity: '', isAvailable: true, image: '', images: [], specs: { ...defaultSpecs }, coupons: [] });
    setPreview('');
    setFile(null);
    setImagesFiles([]);
    setImagesPreview([]);
    setOpen(true);
  };

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleCouponsChange = (e, value) => {
    setForm({ ...form, coupons: value.map(c => c._id) });
  };

  const handleFileChange = e => {
    const f = e.target.files[0];
    setFile(f);
    if (f) {
      setPreview(URL.createObjectURL(f));
    }
  };

  const handleSpecsChange = e => {
    setForm({ ...form, specs: { ...form.specs, [e.target.name]: e.target.value } });
  };

  const handleImagesChange = e => {
    const files = Array.from(e.target.files);
    setImagesFiles(files);
    setImagesPreview(files.map(f => URL.createObjectURL(f)));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('description', form.description);
    formData.append('price', form.price);
    formData.append('priceOriginal', form.priceOriginal);
    formData.append('priceSale', form.priceSale);
    formData.append('promotion', form.promotion);
    formData.append('quantity', form.quantity);
    formData.append('isAvailable', form.isAvailable);
    formData.append('specs', JSON.stringify(form.specs));
    formData.append('coupons', JSON.stringify(form.coupons || []));
    if (file) {
      formData.append('image', file);
    } else if (form.image) {
      formData.append('image', form.image);
    }
    imagesFiles.forEach(img => formData.append('images', img));
    try {
      if (editing) {
        await axios.put(`/api/products/${editing}`, formData, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
      } else {
        await axios.post('/api/products', formData, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
      }
      setOpen(false);
      setFile(null);
      setImagesFiles([]);
      fetchProducts();
    } catch (err) {
      alert('Có lỗi xảy ra: ' + (err.response?.data?.message || err.response?.data?.error || err.message));
    }
  };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const fetchReviews = async (productId) => {
    setReviewLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/products/${productId}/reviews`, { headers: { Authorization: `Bearer ${token}` } });
      setReviews(res.data);
    } catch {
      setReviews([]);
    }
    setReviewLoading(false);
  };

  const handleApproveReview = async (productId, reviewId) => {
    setReviewMsg(''); setReviewError('');
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`/api/products/${productId}/reviews/${reviewId}/approve`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setReviewMsg('Đã duyệt đánh giá!');
      fetchReviews(productId);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Lỗi duyệt đánh giá');
    }
  };
  const handleDeleteReview = async (productId, reviewId) => {
    setReviewMsg(''); setReviewError('');
    if (!window.confirm('Xác nhận xóa đánh giá này?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/products/${productId}/reviews/${reviewId}`, { headers: { Authorization: `Bearer ${token}` } });
      setReviewMsg('Đã xóa đánh giá!');
      fetchReviews(productId);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Lỗi xóa đánh giá');
    }
  };

  return (
    <Box sx={{ display: 'flex', mt: 8 }}>
      <SidebarProductList products={products} setFilteredProducts={() => {}} />
      <Container sx={{ flex: 1 }}>
      <Card sx={{ mb: 3, bgcolor: '#1976d2', color: '#fff', borderRadius: 3, boxShadow: 3 }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: '#fff', color: '#1976d2', width: 48, height: 48 }}>
            <InventoryIcon fontSize="large" />
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight={700}>Quản lý sản phẩm</Typography>
            <Typography variant="subtitle2">Quản trị kho sản phẩm laptop</Typography>
          </Box>
        </CardContent>
      </Card>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2} alignItems="center">
        <Button variant="contained" color="primary" onClick={handleAdd}>Thêm sản phẩm</Button>
        <TextField label="Tìm kiếm sản phẩm" value={search} onChange={e => setSearch(e.target.value)} sx={{ width: 300, bgcolor: '#fff', borderRadius: 1 }} />
      </Stack>
      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: 4, mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ background: 'linear-gradient(90deg, #1976d2 0%, #e53935 100%)' }}>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Tên</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700, textAlign: 'center' }}>Giá bán</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700, textAlign: 'center' }}>Giá gốc</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700, textAlign: 'center' }}>Giá sale</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Khuyến mãi/Coupon</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700, textAlign: 'center' }}>Số lượng</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700, textAlign: 'center' }}>Trạng thái</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Hình ảnh</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Nổi bật</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Bán chạy</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Ngày tạo</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700, textAlign: 'center' }}>Hành động</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredProducts.map(product => (
              <TableRow key={product._id} hover sx={{ transition: '0.2s', '&:hover': { background: '#e3eafc' } }}>
                <TableCell>
                  <Button variant="text" onClick={() => setSelected(product)} sx={{ fontWeight: 600, color: '#1976d2' }}>{product.name}</Button>
                </TableCell>
                <TableCell sx={{ textAlign: 'center' }}>{product.price?.toLocaleString()} VNĐ</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>{product.priceOriginal?.toLocaleString() || '-'}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>{product.priceSale?.toLocaleString() || '-'}</TableCell>
                <TableCell>{(product.coupons || []).map(c => c?.code || c).join(', ') || '-'}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>{product.quantity}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  <Box sx={{ display: 'inline-block', px: 1, py: 0.5, borderRadius: 2, bgcolor: product.isAvailable ? '#43a047' : '#e53935', color: '#fff', fontWeight: 600, fontSize: 13 }}>
                    {product.isAvailable ? 'Còn hàng' : 'Hết hàng'}
                  </Box>
                </TableCell>
                <TableCell>
                  <img src={product.image && product.image.startsWith('/uploads') ? product.image : product.image} alt={product.name} style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 6, border: '2px solid #eee', boxShadow: '0 2px 8px #0001' }} />
                </TableCell>
                <TableCell>
                  <Checkbox checked={!!product.isFeatured} onChange={async e => {
                    const token = localStorage.getItem('token');
                    await axios.patch(`/api/products/${product._id}/flags`, { isFeatured: e.target.checked }, { headers: { Authorization: `Bearer ${token}` } });
                    fetchProducts();
                  }} />
                </TableCell>
                <TableCell>
                  <Checkbox checked={!!product.isBestSeller} onChange={async e => {
                    const token = localStorage.getItem('token');
                    await axios.patch(`/api/products/${product._id}/flags`, { isBestSeller: e.target.checked }, { headers: { Authorization: `Bearer ${token}` } });
                    fetchProducts();
                  }} />
                </TableCell>
                <TableCell>{moment(product.createdAt).format('DD/MM/YYYY HH:mm')}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  <Stack direction="row" spacing={1} justifyContent="center">
                    <Button size="small" onClick={() => handleEdit(product)} variant="outlined" sx={{ borderRadius: 2, fontWeight: 600 }}>Sửa</Button>
                    <Button color="error" size="small" onClick={() => handleDelete(product._id)} variant="outlined" sx={{ borderRadius: 2, fontWeight: 600 }}>Xóa</Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#1976d2' }}>{editing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm'}</DialogTitle>
        <DialogContent>
          <Card sx={{ p: 3, borderRadius: 4, boxShadow: 4, bgcolor: '#f8fafc' }}>
            <form onSubmit={handleSubmit}>
              <TextField label="Tên" name="name" value={form.name} onChange={handleChange} fullWidth margin="normal" required sx={{ mb: 2 }} />
              <Autocomplete
                multiple
                options={coupons}
                getOptionLabel={option => `${option.code} - ${option.description || ''}`}
                value={coupons.filter(c => form.coupons?.includes(c._id))}
                onChange={handleCouponsChange}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip label={option.code} {...getTagProps({ index })} />
                  ))
                }
                renderInput={params => (
                  <TextField {...params} label="Khuyến mãi/Coupon áp dụng" margin="normal" fullWidth sx={{ mb: 2 }} />
                )}
              />
              <TextField label="Mô tả" name="description" value={form.description} onChange={handleChange} fullWidth margin="normal" sx={{ mb: 2 }} />
              <TextField label="Giá bán" name="price" value={form.price} onChange={handleChange} fullWidth margin="normal" required type="number" sx={{ mb: 2 }} />
              <TextField label="Giá gốc" name="priceOriginal" value={form.priceOriginal} onChange={handleChange} fullWidth margin="normal" type="number" sx={{ mb: 2 }} />
              <TextField label="Giá sau giảm" name="priceSale" value={form.priceSale} onChange={handleChange} fullWidth margin="normal" type="number" sx={{ mb: 2 }} />
              <TextField label="Khuyến mãi" name="promotion" value={form.promotion} onChange={handleChange} fullWidth margin="normal" sx={{ mb: 2 }} />
              <TextField label="Số lượng" name="quantity" value={form.quantity} onChange={handleChange} fullWidth margin="normal" type="number" sx={{ mb: 2 }} />
              <TextField label="Quà tặng" name="gifts" value={form.gifts || ''} onChange={handleChange} fullWidth margin="normal" sx={{ mb: 2 }} />
              <Box display="flex" alignItems="center" gap={2} mt={2} sx={{ mb: 2 }}>
                <Typography>Còn hàng:</Typography>
                <input type="checkbox" checked={form.isAvailable} onChange={e => setForm({ ...form, isAvailable: e.target.checked })} />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography fontWeight={700}>Thông số kỹ thuật</Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
                  <Autocomplete
                    options={brands}
                    getOptionLabel={option => option.name}
                    value={brands.find(b => b.name === form.specs.brand) || null}
                    onChange={(e, value) => setForm({ ...form, specs: { ...form.specs, brand: value ? value.name : '' } })}
                    renderInput={params => <TextField {...params} label="Hãng (Brand)" margin="dense" fullWidth required />}
                  />
                  <TextField label="Model" name="model" value={form.specs.model} onChange={handleSpecsChange} fullWidth margin="dense" sx={{ mb: 2 }} />
                </Stack>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
                  <TextField label="CPU" name="cpu" value={form.specs.cpu} onChange={handleSpecsChange} fullWidth margin="dense" sx={{ mb: 2 }} />
                  <TextField label="RAM" name="ram" value={form.specs.ram} onChange={handleSpecsChange} fullWidth margin="dense" sx={{ mb: 2 }} />
                </Stack>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
                  <TextField label="Ổ cứng" name="storage" value={form.specs.storage} onChange={handleSpecsChange} fullWidth margin="dense" sx={{ mb: 2 }} />
                  <TextField label="GPU" name="gpu" value={form.specs.gpu} onChange={handleSpecsChange} fullWidth margin="dense" sx={{ mb: 2 }} />
                </Stack>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
                  <TextField label="Màn hình" name="screen" value={form.specs.screen} onChange={handleSpecsChange} fullWidth margin="dense" sx={{ mb: 2 }} />
                  <TextField label="Hệ điều hành" name="os" value={form.specs.os} onChange={handleSpecsChange} fullWidth margin="dense" sx={{ mb: 2 }} />
                </Stack>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
                  <TextField label="Pin" name="battery" value={form.specs.battery} onChange={handleSpecsChange} fullWidth margin="dense" sx={{ mb: 2 }} />
                  <TextField label="Trọng lượng" name="weight" value={form.specs.weight} onChange={handleSpecsChange} fullWidth margin="dense" sx={{ mb: 2 }} />
                </Stack>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
                  <TextField label="Bảo hành" name="warranty" value={form.specs.warranty} onChange={handleSpecsChange} fullWidth margin="dense" sx={{ mb: 2 }} />
                  <TextField label="Khác" name="other" value={form.specs.other} onChange={handleSpecsChange} fullWidth margin="dense" sx={{ mb: 2 }} />
                </Stack>
              </Box>
              <label style={{ marginTop: 16, marginBottom: 8, display: 'block' }}>
                Ảnh đại diện:
                <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'block', marginTop: 4 }} />
              </label>
              {preview && <img src={preview.startsWith('/uploads') ? preview : preview} alt="preview" style={{ width: 100, marginTop: 8, marginBottom: 8, display: 'block', borderRadius: 4, border: '1px solid #eee' }} />}
              <label style={{ marginTop: 16, marginBottom: 8, display: 'block' }}>
                Ảnh chi tiết (có thể chọn nhiều):
                <input type="file" accept="image/*" multiple onChange={handleImagesChange} style={{ display: 'block', marginTop: 4 }} />
              </label>
              <Stack direction="row" spacing={1} mt={1} mb={2}>
                {imagesPreview.map((img, idx) => (
                  <img key={idx} src={img.startsWith('/uploads') ? img : img} alt="preview" style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4, border: '1px solid #eee' }} />
                ))}
              </Stack>
              <Button type="submit" variant="contained" color="primary" sx={{ mt: 2, borderRadius: 3, fontWeight: 700, fontSize: 16 }} fullWidth>{editing ? 'Cập nhật' : 'Thêm mới'}</Button>
            </form>
          </Card>
        </DialogContent>
      </Dialog>
      <Dialog open={!!selected} onClose={() => setSelected(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#1976d2' }}>Chi tiết sản phẩm</DialogTitle>
        <DialogContent>
          <Card sx={{ p: 3, borderRadius: 4, boxShadow: 4, bgcolor: '#fff', maxWidth: 500, mx: 'auto' }}>
            {selected && (
              <>
                <img src={selected.image && selected.image.startsWith('/uploads') ? selected.image : selected.image} alt={selected.name} style={{ width: '100%', maxHeight: 200, objectFit: 'contain', marginBottom: 16, borderRadius: 4, border: '1px solid #eee' }} />
                <Stack direction="row" spacing={1} mb={2}>
                  {(selected.images || []).map((img, idx) => (
                    <img key={idx} src={img.startsWith('/uploads') ? img : img} alt="detail" style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4, border: '1px solid #eee' }} />
                  ))}
                </Stack>
                <Typography variant="h6" fontWeight={700}>{selected.name}</Typography>
                <Typography>Mô tả: {selected.description}</Typography>
                <Typography>Giá bán: {selected.price?.toLocaleString()} VNĐ</Typography>
                <Typography>Giá gốc: {selected.priceOriginal?.toLocaleString() || '-'}</Typography>
                <Typography>Giá sale: {selected.priceSale?.toLocaleString() || '-'}</Typography>
                <Typography>Khuyến mãi: {selected.promotion || '-'}</Typography>
                <Typography>Số lượng: {selected.quantity}</Typography>
                <Typography>Trạng thái: {selected.isAvailable ? 'Còn hàng' : 'Hết hàng'}</Typography>
                <Typography>Rating: {selected.rating || 0} ({selected.numReviews || 0} đánh giá)</Typography>
                <Box mt={2}>
                  <Typography fontWeight={700}>Thông số kỹ thuật</Typography>
                  {Object.entries(selected.specs || {}).map(([k, v]) => v && (
                    <Typography key={k}>{k}: {v}</Typography>
                  ))}
                </Box>
                <Box mt={1} mb={1}>
                  <Typography fontWeight={700}>Khuyến mãi/Coupon áp dụng:</Typography>
                  {(selected.coupons || []).length === 0 && <Typography>-</Typography>}
                  {(selected.coupons || []).map((c, idx) => (
                    <Chip key={idx} label={c.code || c} sx={{ mr: 1, mb: 1 }} />
                  ))}
                </Box>
                <Typography>Ngày tạo: {moment(selected.createdAt).format('DD/MM/YYYY HH:mm')}</Typography>
                {/* Khu vực quản lý review */}
                <Box mt={3}>
                  <Typography variant="h6" fontWeight={700} mb={1}>Đánh giá & Bình luận</Typography>
                  {reviewMsg && <Alert severity="success" sx={{ mb: 1 }}>{reviewMsg}</Alert>}
                  {reviewError && <Alert severity="error" sx={{ mb: 1 }}>{reviewError}</Alert>}
                  <Button variant="outlined" size="small" onClick={() => fetchReviews(selected._id)} sx={{ mb: 2 }}>Tải lại danh sách đánh giá</Button>
                  {reviewLoading ? <Typography>Đang tải...</Typography> : (
                    <Stack spacing={2}>
                      {reviews.length === 0 && <Typography color="text.secondary">Chưa có đánh giá nào.</Typography>}
                      {reviews.map((r, idx) => (
                        <Box key={r._id || idx} sx={{ bgcolor: '#f8fafc', p: 2, borderRadius: 2, boxShadow: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography fontWeight={700}>{r.name}</Typography>
                            <Rating value={r.rating} readOnly size="small" />
                            <Typography color="text.secondary" fontSize={13}>{new Date(r.createdAt).toLocaleDateString()}</Typography>
                            <Chip label={r.isApproved ? 'Đã duyệt' : 'Chờ duyệt'} color={r.isApproved ? 'success' : 'warning'} size="small" sx={{ ml: 1 }} />
                          </Box>
                          <Typography sx={{ mt: 1 }}>{r.comment}</Typography>
                          <Stack direction="row" spacing={1} mt={1}>
                            {!r.isApproved && <Button size="small" variant="contained" color="success" onClick={() => handleApproveReview(selected._id, r._id)}>Duyệt</Button>}
                            <Button size="small" variant="outlined" color="error" onClick={() => handleDeleteReview(selected._id, r._id)}>Xóa</Button>
                          </Stack>
                        </Box>
                      ))}
                    </Stack>
                  )}
                </Box>
              </>
            )}
          </Card>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)} fullWidth>Đóng</Button>
        </DialogActions>
      </Dialog>
    </Container>
    </Box>
  );
};

export default ProductAdmin; 