import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Switch, FormControlLabel } from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import axios from 'axios';

const emptyCategory = { name: '', description: '', isActive: true, parent: '', icon: '' };

const CategoryAdmin = () => {
  const [categories, setCategories] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyCategory);
  const [parentOptions, setParentOptions] = useState([]);
  const iconList = [
    'laptop', 'desktop', 'gaming', 'office', 'phone', 'tablet', 'accessory', 'monitor', 'printer', 'network', 'other'
  ];

  const fetchCategories = async () => {
    const res = await axios.get('/api/categories');
    setCategories(res.data);
    setParentOptions(res.data);
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleOpen = (category = null) => {
    setEditing(category);
    setForm(category ? { ...category, parent: category.parent?._id || category.parent || '' } : emptyCategory);
    setOpen(true);
  };
  const handleClose = () => { setOpen(false); setEditing(null); };

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async () => {
    const submitData = { ...form };
    // Nếu parent là chuỗi rỗng hoặc không hợp lệ, set về null
    if (!submitData.parent || submitData.parent === '' || submitData.parent === undefined) {
      submitData.parent = null;
    }
    const token = localStorage.getItem('token');
    if (editing) {
      await axios.put(`/api/categories/${editing._id}`, submitData, { headers: { Authorization: `Bearer ${token}` } });
    } else {
      await axios.post('/api/categories', submitData, { headers: { Authorization: `Bearer ${token}` } });
    }
    fetchCategories();
    handleClose();
  };

  const handleDelete = async id => {
    if (window.confirm('Xóa danh mục này?')) {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/categories/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchCategories();
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" fontWeight={700}>Quản lý Danh mục sản phẩm</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>Thêm danh mục</Button>
      </Box>
      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: 4, mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ background: 'linear-gradient(90deg, #1976d2 0%, #e53935 100%)' }}>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Tên danh mục</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Mô tả</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700, textAlign: 'center' }}>Hiển thị</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700, textAlign: 'center' }}>Hành động</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {categories.map(cat => (
              <TableRow key={cat._id} hover sx={{ transition: '0.2s', '&:hover': { background: '#e3eafc' } }}>
                <TableCell>{cat.name}</TableCell>
                <TableCell>{cat.description}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  <Box sx={{ display: 'inline-block', px: 1, py: 0.5, borderRadius: 2, bgcolor: cat.isActive ? '#43a047' : '#e53935', color: '#fff', fontWeight: 600, fontSize: 13 }}>
                    {cat.isActive ? 'Hiển thị' : 'Ẩn'}
                  </Box>
                </TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  <IconButton onClick={() => handleOpen(cat)}><Edit /></IconButton>
                  <IconButton color="error" onClick={() => handleDelete(cat._id)}><Delete /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Cập nhật danh mục' : 'Thêm danh mục'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField 
            label="Tên danh mục" 
            name="name" 
            value={form.name} 
            onChange={handleChange} 
            fullWidth 
            required
            sx={{ mb: 2 }}
          />
          <TextField 
            label="Mô tả" 
            name="description" 
            value={form.description} 
            onChange={handleChange} 
            fullWidth 
            multiline
            minRows={2}
            sx={{ mb: 2 }}
          />
          <TextField
            select
            label="Danh mục cha (nếu có)"
            name="parent"
            value={form.parent || ''}
            onChange={handleChange}
            fullWidth
            sx={{ mb: 2 }}
          >
            <option value="">Không có (danh mục gốc)</option>
            {parentOptions.filter(opt => !editing || opt._id !== editing._id).map(opt => (
              <option key={opt._id} value={opt._id}>{opt.name}</option>
            ))}
          </TextField>
          <TextField
            select
            label="Icon (tùy chọn)"
            name="icon"
            value={form.icon || ''}
            onChange={handleChange}
            fullWidth
            sx={{ mb: 2 }}
          >
            <option value="">Không có</option>
            {iconList.map(icon => (
              <option key={icon} value={icon}>{icon}</option>
            ))}
          </TextField>
          <FormControlLabel 
            control={<Switch checked={form.isActive} name="isActive" onChange={handleChange} />} 
            label="Hiển thị" 
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Hủy</Button>
          <Button onClick={handleSubmit} variant="contained">Lưu</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CategoryAdmin; 