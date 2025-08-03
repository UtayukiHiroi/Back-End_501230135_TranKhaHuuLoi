import React, { useEffect, useState } from 'react';
import { Container, Typography, Button, Table, TableHead, TableRow, TableCell, TableBody, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Select, MenuItem, Stack, IconButton, Box, Avatar, Autocomplete, Chip, Input } from '@mui/material';
import axios from 'axios';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import dayjs from 'dayjs';

const eventTypes = [
  { value: 'discount', label: 'Giảm giá' },
  { value: 'freeship', label: 'Freeship' },
  { value: 'combo', label: 'Combo' },
  { value: 'flashsale', label: 'Flash Sale' },
  { value: 'ad', label: 'Quảng cáo' },
  { value: 'other', label: 'Khác' },
];
const eventUserTypes = [
  { value: 'allUser', label: 'Phát cho tất cả người dùng' },
  { value: 'condition', label: 'Theo điều kiện' },
];

const EventAdmin = () => {
  const [events, setEvents] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', shortDesc: '', description: '', howToJoin: '', detailLink: '', banner: '', type: 'discount', eventType: 'allUser', startDate: '', endDate: '', isActive: true, products: [], coupons: [], condition: '' });
  const [bannerFile, setBannerFile] = useState(null);
  const [imagesFiles, setImagesFiles] = useState([]);
  const [imagesPreview, setImagesPreview] = useState([]);
  const [gifts, setGifts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [allCoupons, setAllCoupons] = useState([]);

  useEffect(() => {
    fetchEvents();
    axios.get('/api/products').then(res => setAllProducts(res.data));
    axios.get('/api/coupons').then(res => setAllCoupons(res.data));
  }, []);

  const fetchEvents = async () => {
    const res = await axios.get('/api/events');
    setEvents(res.data);
  };

  const handleOpen = (event = null) => {
    setEditing(event?._id || null);
    setForm(event ? {
      name: event.name,
      shortDesc: event.shortDesc || '',
      description: event.description || '',
      howToJoin: event.howToJoin || '',
      detailLink: event.detailLink || '',
      banner: event.banner || '',
      type: event.type,
      eventType: event.eventType || 'allUser',
      startDate: event.startDate ? dayjs(event.startDate).format('YYYY-MM-DD') : '',
      endDate: event.endDate ? dayjs(event.endDate).format('YYYY-MM-DD') : '',
      isActive: event.isActive,
      products: event.products ? event.products.map(p => (typeof p === 'string' ? p : p._id)) : [],
      coupons: event.coupons ? event.coupons.map(c => (typeof c === 'string' ? c : c._id)) : [],
      condition: event.condition || ''
    } : { name: '', shortDesc: '', description: '', howToJoin: '', detailLink: '', banner: '', type: 'discount', eventType: 'allUser', startDate: '', endDate: '', isActive: true, products: [], coupons: [], condition: '' });
    setBannerFile(null);
    setImagesFiles([]);
    setImagesPreview(event?.images || []);
    setGifts(event?.gifts || []);
    setOpen(true);
  };
  const handleClose = () => { setOpen(false); setEditing(null); };
  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };
  const handleBannerChange = e => {
    const file = e.target.files[0];
    if (file) setBannerFile(file);
  };
  const handleImagesChange = e => {
    const files = Array.from(e.target.files);
    setImagesFiles(files);
    setImagesPreview(files.map(f => URL.createObjectURL(f)));
  };
  const handleGiftChange = (idx, value) => {
    setGifts(g => g.map((gift, i) => i === idx ? value : gift));
  };
  const handleAddGift = () => setGifts(g => [...g, '']);
  const handleRemoveGift = idx => setGifts(g => g.filter((_, i) => i !== idx));
  const handleProductChange = (e, value) => {
    setForm(f => ({ ...f, products: value.map(p => p._id) }));
  };
  const handleCouponChange = (e, value) => {
    setForm(f => ({ ...f, coupons: value.map(c => c._id) }));
  };
  const handleSubmit = async e => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (Array.isArray(v)) {
        formData.append(k, JSON.stringify(v));
      } else {
        formData.append(k, v);
      }
    });
    if (bannerFile) formData.append('banner', bannerFile);
    imagesFiles.forEach(img => formData.append('images', img));
    formData.append('gifts', JSON.stringify(gifts));
    if (editing) {
      await axios.put(`/api/events/${editing}`, formData, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
    } else {
      await axios.post('/api/events', formData, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
    }
    setOpen(false);
    fetchEvents();
  };
  const handleDelete = async id => {
    if (!window.confirm('Xác nhận xóa event?')) return;
    const token = localStorage.getItem('token');
    await axios.delete(`/api/events/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    fetchEvents();
  };
  return (
    <Container sx={{ mt: 8, mb: 10 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" fontWeight={700}>Quản lý sự kiện/khuyến mãi/quảng cáo</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()}>Thêm event</Button>
      </Stack>
      <Box sx={{ overflowX: 'auto', boxShadow: 2, borderRadius: 2, bgcolor: '#fff' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#e3eafc' }}>
            <TableRow>
              <TableCell>Banner</TableCell>
              <TableCell>Tên</TableCell>
              <TableCell>Loại</TableCell>
              <TableCell>Thời gian</TableCell>
              <TableCell>Sản phẩm</TableCell>
              <TableCell>Coupon</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell>Hành động</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {events.map(event => (
              <TableRow key={event._id} hover>
                <TableCell>{event.banner && <Avatar src={event.banner} variant="rounded" />}</TableCell>
                <TableCell>{event.name}</TableCell>
                <TableCell>{eventTypes.find(t => t.value === event.type)?.label || event.type}</TableCell>
                <TableCell>{event.startDate ? dayjs(event.startDate).format('DD/MM/YYYY') : ''} - {event.endDate ? dayjs(event.endDate).format('DD/MM/YYYY') : ''}</TableCell>
                <TableCell>{(event.products || []).map(p => p?.name || p).join(', ')}</TableCell>
                <TableCell>{(event.coupons || []).map(c => c?.code || c).join(', ')}</TableCell>
                <TableCell>{event.isActive ? 'Đang hoạt động' : 'Ngừng'}</TableCell>
                <TableCell>
                  <IconButton onClick={() => handleOpen(event)}><EditIcon /></IconButton>
                  <IconButton color="error" onClick={() => handleDelete(event._id)}><DeleteIcon /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Chỉnh sửa event' : 'Thêm event'}</DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <TextField label="Tên sự kiện" name="name" value={form.name} onChange={handleChange} fullWidth required />
              <TextField label="Mô tả ngắn" name="shortDesc" value={form.shortDesc} onChange={handleChange} fullWidth />
              <TextField label="Nội dung chi tiết" name="description" value={form.description} onChange={handleChange} fullWidth multiline minRows={3} />
              <TextField label="Cách tham gia" name="howToJoin" value={form.howToJoin} onChange={handleChange} fullWidth multiline minRows={2} />
              <TextField label="Link chi tiết ngoài (nếu có)" name="detailLink" value={form.detailLink} onChange={handleChange} fullWidth />
              <Box>
                <label htmlFor="event-banner-upload">
                  <Input id="event-banner-upload" type="file" sx={{ display: 'none' }} onChange={handleBannerChange} />
                  <Button variant="outlined" component="span">Chọn banner</Button>
                </label>
                {form.banner && <Avatar src={form.banner} variant="rounded" sx={{ ml: 2 }} />}
              </Box>
              <Box>
                <label htmlFor="event-images-upload">
                  <Input id="event-images-upload" type="file" sx={{ display: 'none' }} multiple onChange={handleImagesChange} />
                  <Button variant="outlined" component="span">Upload thêm ảnh</Button>
                </label>
                <Stack direction="row" spacing={1} mt={1}>
                  {imagesPreview.map((img, idx) => (
                    <Avatar key={idx} src={img} variant="rounded" sx={{ width: 56, height: 56 }} />
                  ))}
                </Stack>
              </Box>
              <Select name="type" value={form.type} onChange={handleChange} fullWidth>
                {eventTypes.map(t => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
              </Select>
              <Select name="eventType" value={form.eventType} onChange={handleChange} fullWidth>
                {eventUserTypes.map(t => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
              </Select>
              <Autocomplete
                multiple
                options={allProducts}
                getOptionLabel={option => option.name}
                value={allProducts.filter(p => form.products?.includes(p._id))}
                onChange={handleProductChange}
                renderInput={params => <TextField {...params} label="Chọn sản phẩm áp dụng" margin="normal" />}
                isOptionEqualToValue={(option, value) => option._id === value._id}
              />
              <Autocomplete
                multiple
                options={allCoupons}
                getOptionLabel={option => option.code}
                value={allCoupons.filter(c => form.coupons?.includes(c._id))}
                onChange={handleCouponChange}
                renderInput={params => <TextField {...params} label="Chọn coupon áp dụng" margin="normal" />}
                isOptionEqualToValue={(option, value) => option._id === value._id}
              />
              <Box>
                <Typography fontWeight={600} mb={1}>Danh sách quà tặng</Typography>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  {gifts.map((gift, idx) => (
                    <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <TextField value={gift} onChange={e => handleGiftChange(idx, e.target.value)} size="small" label={`Quà tặng #${idx + 1}`} />
                      <Button color="error" onClick={() => handleRemoveGift(idx)}>-</Button>
                    </Box>
                  ))}
                  <Button onClick={handleAddGift} variant="outlined">+ Thêm quà</Button>
                </Stack>
              </Box>
              <TextField label="Điều kiện nhận" name="condition" value={form.condition} onChange={handleChange} fullWidth />
              <TextField label="Ngày bắt đầu" name="startDate" value={form.startDate} onChange={handleChange} fullWidth type="date" InputLabelProps={{ shrink: true }} />
              <TextField label="Ngày kết thúc" name="endDate" value={form.endDate} onChange={handleChange} fullWidth type="date" InputLabelProps={{ shrink: true }} />
              <Select name="isActive" value={form.isActive} onChange={handleChange} fullWidth>
                <MenuItem value={true}>Đang hoạt động</MenuItem>
                <MenuItem value={false}>Ngừng</MenuItem>
              </Select>
              <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>{editing ? 'Cập nhật' : 'Thêm mới'}</Button>
            </Stack>
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} fullWidth>Đóng</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default EventAdmin; 