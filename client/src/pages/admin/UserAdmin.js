import React, { useEffect, useState } from 'react';
import { Container, Typography, Button, Table, TableHead, TableRow, TableCell, TableBody, Dialog, DialogTitle, DialogContent, TextField, Select, MenuItem, DialogActions, Chip, Grid, Avatar, IconButton, Box, Stack, Input, Tabs, Tab } from '@mui/material';
import axios from 'axios';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import PhotoCamera from '@mui/icons-material/PhotoCamera';

const UserAdmin = () => {
  const [users, setUsers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user', avatar: '' });
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [tab, setTab] = useState(0);

  useEffect(() => { fetchUsers(); }, []);
  const fetchUsers = () => {
    const token = localStorage.getItem('token');
    axios.get('/api/users', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setUsers(res.data));
  };
  const handleEdit = (user) => {
    setEditing(user._id);
    setForm({
      name: user.name || '',
      email: user.email || '',
      password: '',
      role: user.role || 'user',
      avatar: user.avatar || ''
    });
    setPreview(user.avatar || '');
    setAvatarFile(null);
    setOpen(true);
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Xác nhận xóa tài khoản?')) return;
    const token = localStorage.getItem('token');
    await axios.delete(`/api/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    fetchUsers();
  };
  const handlePromote = async (id) => {
    const token = localStorage.getItem('token');
    await axios.put(`/api/users/promote/${id}`, {}, { headers: { Authorization: `Bearer ${token}` } });
    fetchUsers();
  };
  const handleChange = e => { setForm({ ...form, [e.target.name]: e.target.value }); };
  const handleAvatarChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };
  const handleSubmit = async e => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    if (!token) {
      alert('Vui lòng đăng nhập lại!');
      return;
    }
    
    // Kiểm tra validation cơ bản
    if (!form.name || !form.email) {
      alert('Vui lòng điền đầy đủ tên và email!');
      return;
    }
    
    // Kiểm tra định dạng email
    const emailRegex = /^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/;
    if (!emailRegex.test(form.email)) {
      alert('Email không hợp lệ!');
      return;
    }
    
    // Kiểm tra mật khẩu nếu có
    if (form.password && form.password.length < 6) {
      alert('Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }
    
    try {
      const data = new FormData();
      data.append('name', form.name.trim());
      data.append('email', form.email.trim());
      data.append('role', form.role || 'user');
      
      if (form.password && form.password.trim()) {
        data.append('password', form.password);
      }
      
      if (avatarFile) {
        data.append('avatar', avatarFile);
      }
      
      const response = await axios.put(`/api/users/${editing}`, data, { 
        headers: { 
          Authorization: `Bearer ${token}`, 
          'Content-Type': 'multipart/form-data' 
        } 
      });
      
      if (response.data.success) {
        alert(response.data.message || 'Cập nhật user thành công!');
      } else {
        alert(response.data.message || 'Có lỗi xảy ra!');
      }
      
      setEditing(null);
      setForm({ name: '', email: '', password: '', role: 'user', avatar: '' });
      setAvatarFile(null);
      setPreview('');
      setOpen(false);
      fetchUsers();
      
    } catch (error) {
      console.error('Update user error:', error);
      if (error.response && error.response.status === 401) {
        alert('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại!');
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        // Không reload trang, chỉ gửi event để cập nhật UI
        window.dispatchEvent(new Event('userChanged'));
        // Đóng dialog và reset form
        setEditing(null);
        setForm({ name: '', email: '', password: '', role: 'user', avatar: '' });
        setAvatarFile(null);
        setPreview('');
        setOpen(false);
      } else {
        const errorMessage = error.response?.data?.message || 'Có lỗi xảy ra khi cập nhật user!';
        alert(errorMessage);
      }
    }
  };
  const currentUser = JSON.parse(localStorage.getItem('user'));
  const usersTab = users.filter(u => u.role === 'user');
  const adminsTab = users.filter(u => u.role === 'admin');
  const filteredUsers = usersTab.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));
  const filteredAdmins = adminsTab.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));
  return (
    <Container sx={{ mt: 8 }}>
      <Typography variant="h5" gutterBottom fontWeight={700} color="primary">Quản lý người dùng</Typography>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Người dùng" />
        <Tab label="Admin" />
      </Tabs>
      <TextField label="Tìm kiếm" value={search} onChange={e => setSearch(e.target.value)} sx={{ mb: 2, width: 300 }} />
      {tab === 0 ? (
        <Box sx={{ overflowX: 'auto', boxShadow: 2, borderRadius: 2, bgcolor: '#fff' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Avatar</TableCell>
                <TableCell>Tên</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Quyền</TableCell>
                <TableCell>Hành động</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.map(user => (
                <TableRow key={user._id} hover>
                  <TableCell><Avatar src={user.avatar} alt={user.name} /></TableCell>
                  <TableCell><Button variant="text" onClick={() => setSelected(user)}>{user.name}</Button></TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.role}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1}>
                      <Button size="small" onClick={() => handleEdit(user)} variant="outlined">Sửa</Button>
                      <Button color="error" size="small" onClick={() => handleDelete(user._id)} variant="outlined">Xóa</Button>
                      <Button color="success" size="small" onClick={() => handlePromote(user._id)} variant="contained">Bổ nhiệm admin</Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      ) : (
        <Box sx={{ overflowX: 'auto', boxShadow: 2, borderRadius: 2, bgcolor: '#fff' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Avatar</TableCell>
                <TableCell>Tên</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Quyền</TableCell>
                <TableCell>Hành động</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredAdmins.map(admin => (
                <TableRow key={admin._id} hover>
                  <TableCell><Avatar src={admin.avatar} alt={admin.name} /></TableCell>
                  <TableCell><Button variant="text" onClick={() => setSelected(admin)}>{admin.name}</Button></TableCell>
                  <TableCell>{admin.email}</TableCell>
                  <TableCell>{admin.role}</TableCell>
                  <TableCell>
                    {admin.email !== currentUser?.email && (
                      <Stack direction="row" spacing={1}>
                        <Button size="small" onClick={() => handleEdit(admin)} variant="outlined">Sửa</Button>
                        <Button color="error" size="small" onClick={() => handleDelete(admin._id)} variant="outlined">Xóa</Button>
                      </Stack>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Chỉnh sửa thông tin</DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmit} encType="multipart/form-data">
            <Box display="flex" flexDirection="column" alignItems="center" mb={2}>
              <Avatar src={preview} sx={{ width: 80, height: 80, mb: 1, border: '2px solid #1976d2' }} />
              <label htmlFor="avatar-upload">
                <Input id="avatar-upload" type="file" sx={{ display: 'none' }} onChange={handleAvatarChange} />
                <IconButton color="primary" component="span">
                  <PhotoCamera />
                </IconButton>
                <Typography variant="caption">Đổi avatar</Typography>
              </label>
            </Box>
            <TextField label="Tên" name="name" value={form.name} onChange={handleChange} fullWidth margin="normal" required />
            <TextField label="Email" name="email" value={form.email} onChange={handleChange} fullWidth margin="normal" required />
            <TextField label="Mật khẩu mới (bỏ trống nếu không đổi)" name="password" type="password" value={form.password} onChange={handleChange} fullWidth margin="normal" />
            <Select name="role" value={form.role} onChange={handleChange} fullWidth margin="normal">
              <MenuItem value="user">User</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </Select>
            <Button type="submit" variant="contained" color="primary" sx={{ mt: 2 }} fullWidth>Cập nhật</Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={!!selected} onClose={() => setSelected(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Chi tiết người dùng</DialogTitle>
        <DialogContent>
          {selected && (
            <Grid container spacing={2} sx={{ minWidth: 320 }} justifyContent="center">
              <Grid item xs={12} display="flex" justifyContent="center">
                <Avatar src={selected.avatar} sx={{ width: 90, height: 90, mb: 1, border: '2px solid #1976d2' }} />
              </Grid>
              <Grid item xs={12} display="flex" alignItems="center" justifyContent="center">
                <Typography variant="h6">{selected.name}</Typography>
                <Chip
                  icon={selected.isVerified ? <VerifiedUserIcon color="primary" /> : null}
                  label={selected.isVerified ? 'Đã xác thực' : 'Chưa xác thực'}
                  color={selected.isVerified ? 'success' : 'warning'}
                  size="small"
                  sx={{ ml: 1 }}
                />
              </Grid>
              <Grid item xs={12}><Typography>Email: {selected.email}</Typography></Grid>
              <Grid item xs={12}><Typography>Số điện thoại: {selected.phone || '---'}</Typography></Grid>
              <Grid item xs={12}><Typography>Địa chỉ: {selected.address || '---'}</Typography></Grid>
              <Grid item xs={12}><Typography>Ngày sinh: {selected.dob || '---'}</Typography></Grid>
              <Grid item xs={12}><Typography>Số CCCD: {selected.cccd ? selected.cccd.replace(/.(?=.{4})/g, '*') : '---'}</Typography></Grid>
              <Grid item xs={12}><Typography>Quyền: {selected.role}</Typography></Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)} fullWidth>Đóng</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default UserAdmin; 