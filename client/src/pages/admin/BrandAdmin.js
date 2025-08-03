import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Switch, FormControlLabel, Avatar } from '@mui/material';
import { Add, Edit, Delete, Image } from '@mui/icons-material';
import axios from 'axios';

const emptyBrand = { name: '', logo: '', description: '', isActive: true };

const BrandAdmin = () => {
  const [brands, setBrands] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyBrand);
  const [uploading, setUploading] = useState(false);

  const fetchBrands = async () => {
    const res = await axios.get('/api/brands');
    setBrands(res.data);
  };

  useEffect(() => { fetchBrands(); }, []);

  const handleOpen = (brand = null) => {
    setEditing(brand);
    setForm(brand ? { ...brand } : emptyBrand);
    setOpen(true);
  };
  const handleClose = () => { setOpen(false); setEditing(null); };

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleUpload = async e => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    // Sửa endpoint upload logo brand
    const res = await axios.post('/api/brands/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    setForm(f => ({ ...f, logo: res.data.url }));
    setUploading(false);
  };

  const handleSubmit = async () => {
    if (editing) {
      await axios.put(`/api/brands/${editing._id}`, form);
    } else {
      await axios.post('/api/brands', form);
    }
    fetchBrands();
    handleClose();
  };

  const handleDelete = async id => {
    if (window.confirm('Xóa thương hiệu này?')) {
      await axios.delete(`/api/brands/${id}`);
      fetchBrands();
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" fontWeight={700}>Quản lý Thương hiệu (Brand)</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>Thêm thương hiệu</Button>
      </Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Logo</TableCell>
              <TableCell>Tên thương hiệu</TableCell>
              <TableCell>Mô tả</TableCell>
              <TableCell>Hiển thị</TableCell>
              <TableCell>Hành động</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {brands.map(b => (
              <TableRow key={b._id}>
                <TableCell>{b.logo && <Avatar src={b.logo} alt={b.name} sx={{ width: 80, height: 80, bgcolor: '#fff', border: '3px solid #111', p: 1 }} />}</TableCell>
                <TableCell>{b.name}</TableCell>
                <TableCell>{b.description}</TableCell>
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
        <DialogTitle>{editing ? 'Cập nhật thương hiệu' : 'Thêm thương hiệu'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Button variant="outlined" component="label" startIcon={<Image />} disabled={uploading}>
            {form.logo ? 'Đổi logo' : 'Upload logo'}
            <input type="file" hidden accept="image/*" onChange={handleUpload} />
          </Button>
          {form.logo && <Avatar src={form.logo} alt="logo" sx={{ width: 80, height: 80, mx: 'auto', my: 2 }} />}
          <TextField label="Tên thương hiệu" name="name" value={form.name} onChange={handleChange} fullWidth required />
          <TextField label="Mô tả" name="description" value={form.description} onChange={handleChange} fullWidth multiline minRows={2} />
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

export default BrandAdmin; 