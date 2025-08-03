import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Switch, FormControlLabel, Stack } from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import axios from 'axios';

const emptyMarquee = { content: '', order: 0, isActive: true };

const MarqueeAdmin = () => {
  const [marquees, setMarquees] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyMarquee);

  const fetchMarquees = async () => {
    const res = await axios.get('/api/marquees');
    setMarquees(res.data);
  };

  useEffect(() => { fetchMarquees(); }, []);

  const handleOpen = (marquee = null) => {
    setEditing(marquee);
    setForm(marquee ? { ...marquee } : emptyMarquee);
    setOpen(true);
  };
  const handleClose = () => { setOpen(false); setEditing(null); };

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async () => {
    if (editing) {
      await axios.put(`/api/marquees/${editing._id}`, form);
    } else {
      await axios.post('/api/marquees', form);
    }
    fetchMarquees();
    handleClose();
  };

  const handleDelete = async id => {
    if (window.confirm('Xóa dòng chữ chạy này?')) {
      await axios.delete(`/api/marquees/${id}`);
      fetchMarquees();
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" fontWeight={700}>Quản lý Dòng chữ chạy (Marquee)</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>Thêm dòng chữ</Button>
      </Box>
      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: 4, mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ background: 'linear-gradient(90deg, #1976d2 0%, #e53935 100%)' }}>
              <TableCell sx={{ color: '#fff', fontWeight: 700 }}>Nội dung</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700, textAlign: 'center' }}>Thứ tự</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700, textAlign: 'center' }}>Hiển thị</TableCell>
              <TableCell sx={{ color: '#fff', fontWeight: 700, textAlign: 'center' }}>Hành động</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {marquees.map(m => (
              <TableRow key={m._id} hover sx={{ transition: '0.2s', '&:hover': { background: '#e3eafc' } }}>
                <TableCell sx={{ maxWidth: 400, wordWrap: 'break-word' }}>{m.content}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>{m.order}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  <Box sx={{ display: 'inline-block', px: 1, py: 0.5, borderRadius: 2, bgcolor: m.isActive ? '#43a047' : '#e53935', color: '#fff', fontWeight: 600, fontSize: 13 }}>
                    {m.isActive ? 'Hiển thị' : 'Ẩn'}
                  </Box>
                </TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  <Stack direction="row" spacing={1} justifyContent="center">
                    <IconButton onClick={() => handleOpen(m)}><Edit /></IconButton>
                    <IconButton color="error" onClick={() => handleDelete(m._id)}><Delete /></IconButton>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Cập nhật dòng chữ chạy' : 'Thêm dòng chữ chạy'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField 
            label="Nội dung" 
            name="content" 
            value={form.content} 
            onChange={handleChange} 
            fullWidth 
            multiline 
            minRows={3}
            placeholder="Nhập nội dung dòng chữ chạy..."
            sx={{ mb: 2 }}
          />
          <TextField 
            label="Thứ tự" 
            name="order" 
            type="number" 
            value={form.order} 
            onChange={handleChange} 
            fullWidth 
            sx={{ mb: 2 }}
          />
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

export default MarqueeAdmin; 