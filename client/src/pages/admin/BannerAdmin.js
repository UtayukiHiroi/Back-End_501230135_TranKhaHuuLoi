import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Switch, FormControlLabel, InputAdornment } from '@mui/material';
import { Add, Edit, Delete, Image } from '@mui/icons-material';
import axios from 'axios';

const emptyBanner = { images: [], title: '', link: '', order: 0, isActive: true };

const BannerAdmin = () => {
  const [banners, setBanners] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyBanner);
  const [uploading, setUploading] = useState(false);

  const fetchBanners = async () => {
    const res = await axios.get('/api/banners');
    setBanners(res.data);
  };

  useEffect(() => { fetchBanners(); }, []);

  const handleOpen = (banner = null) => {
    setEditing(banner);
    setForm(banner ? { ...banner } : emptyBanner);
    setOpen(true);
  };
  const handleClose = () => { setOpen(false); setEditing(null); };

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleUpload = async e => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    const res = await axios.post('/api/banners/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    setForm(f => ({ ...f, images: [...f.images, ...res.data.urls] }));
    setUploading(false);
  };

  const handleSubmit = async () => {
    const data = { ...form };
    if (editing) {
      await axios.put(`/api/banners/${editing._id}`, data);
    } else {
      await axios.post('/api/banners', data);
    }
    fetchBanners();
    handleClose();
  };

  const handleDelete = async id => {
    if (window.confirm('Xóa banner này?')) {
      await axios.delete(`/api/banners/${id}`);
      fetchBanners();
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" fontWeight={700}>Quản lý Banner (Slider quảng cáo)</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>Thêm banner</Button>
      </Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Ảnh</TableCell>
              <TableCell>Tiêu đề</TableCell>
              <TableCell>Link</TableCell>
              <TableCell>Thứ tự</TableCell>
              <TableCell>Hiển thị</TableCell>
              <TableCell>Hành động</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {banners.map(b => (
              <TableRow key={b._id}>
                <TableCell>
                  {b.images && b.images.length > 0 && (
                    <img src={b.images[0]} alt="banner" style={{ width: 120, borderRadius: 8 }} />
                  )}
                </TableCell>
                <TableCell>{b.title}</TableCell>
                <TableCell><a href={b.link} target="_blank" rel="noopener noreferrer">{b.link}</a></TableCell>
                <TableCell>{b.order}</TableCell>
                <TableCell><Switch checked={b.isActive} disabled /></TableCell>
                <TableCell>
                  <IconButton onClick={() => handleOpen(b)}><Edit /></IconButton>
                  <IconButton color="error" onClick={() => handleDelete(b._id)}><Delete /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Cập nhật banner' : 'Thêm banner'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Button variant="outlined" component="label" startIcon={<Image />} disabled={uploading}>
            {form.images.length ? 'Thêm ảnh' : 'Upload ảnh'}
            <input type="file" hidden accept="image/*" multiple onChange={handleUpload} />
          </Button>
          {form.images.length > 0 && (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
              {form.images.map((img, idx) => (
                <img key={idx} src={img} alt="banner" style={{ width: 120, borderRadius: 8 }} />
              ))}
            </Box>
          )}
          <TextField label="Tiêu đề" name="title" value={form.title} onChange={handleChange} fullWidth />
          <TextField label="Link" name="link" value={form.link} onChange={handleChange} fullWidth InputProps={{ startAdornment: <InputAdornment position="start">https://</InputAdornment> }} />
          <TextField label="Thứ tự" name="order" type="number" value={form.order} onChange={handleChange} fullWidth />
          <FormControlLabel control={<Switch checked={form.isActive} name="isActive" onChange={handleChange} />} label="Hiển thị" />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Hủy</Button>
          <Button onClick={handleSubmit} variant="contained">Lưu</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BannerAdmin; 