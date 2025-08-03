
import React, { useState } from 'react';
import { Box, Typography, Avatar, Button, TextField, Input, Stack, Card, CardContent, Grid, Chip } from '@mui/material';
import axios from 'axios';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import SettingsIcon from '@mui/icons-material/Settings';

const AdminSettings = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(user?.avatar || '');
  const [msg, setMsg] = useState('');
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [dob, setDob] = useState(user?.dob || '');
  const [address, setAddress] = useState(user?.address || '');
  const [profile, setProfile] = useState(user?.profile || '');

  const handleFileChange = e => {
    const f = e.target.files[0];
    setFile(f);
    if (f) setPreview(URL.createObjectURL(f));
    // Tự động upload avatar ngay khi chọn file
    uploadAvatar(f);
  };

  const uploadAvatar = async (file) => {
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('avatar', file);
    try {
      const res = await axios.put('/api/users/profile', formData, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
      localStorage.setItem('user', JSON.stringify(res.data.user || res.data));
      setMsg('Đổi ảnh đại diện thành công!');
      // Trigger event để cập nhật UI thay vì reload trang
      window.dispatchEvent(new Event('userUpdated'));
      // Cập nhật state local
      setAvatar(res.data.user?.avatar || res.data.avatar);
      setPreview(res.data.user?.avatar || res.data.avatar);
    } catch (err) {
      setMsg('Lỗi khi đổi ảnh đại diện!');
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('name', name);
    formData.append('fullName', fullName);
    formData.append('phone', phone);
    formData.append('dob', dob);
    formData.append('address', address);
    if (user?.email !== 'superadmin@shop.com') formData.append('profile', profile);
    if (password) formData.append('password', password);
    if (file) formData.append('avatar', file);
    try {
      const res = await axios.put('/api/users/profile', formData, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
      localStorage.setItem('user', JSON.stringify(res.data.user || res.data));
      setMsg('Cập nhật thành công!');
      // Trigger event để cập nhật UI thay vì reload trang
      window.dispatchEvent(new Event('userUpdated'));
      // Reset password field
      setPassword('');
      setFile(null);
    } catch (err) {
      setMsg('Cập nhật thất bại!');
    }
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto', mt: 6 }}>
      <Card sx={{ mb: 3, bgcolor: '#1976d2', color: '#fff', borderRadius: 3, boxShadow: 3 }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: '#fff', color: '#1976d2', width: 48, height: 48 }}>
            <SettingsIcon fontSize="large" />
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight={700}>Cài đặt tài khoản Admin</Typography>
            <Typography variant="subtitle2">Quản lý thông tin cá nhân và bảo mật</Typography>
          </Box>
        </CardContent>
      </Card>
      <Card sx={{ p: 3, borderRadius: 4, boxShadow: 3 }}>
        <Box display="flex" flexDirection="column" alignItems="center" mb={2}>
          <Avatar src={preview} sx={{ width: 100, height: 100, mb: 1, border: '3px solid #1976d2' }} />
          {user?.isVerified ? (
            <Chip icon={<VerifiedUserIcon color="primary" />} label="Đã xác thực" color="success" size="small" />
          ) : (
            <Chip label="Chưa xác thực" color="warning" size="small" />
          )}
        </Box>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}><Typography variant="subtitle2">Tên:</Typography><Typography>{user?.name}</Typography></Grid>
            <Grid item xs={12} sm={6}><Typography variant="subtitle2">Email:</Typography><Typography>{user?.email}</Typography></Grid>
            <Grid item xs={12} sm={6}><Typography variant="subtitle2">Số điện thoại:</Typography><Typography>{user?.phone || '---'}</Typography></Grid>
            <Grid item xs={12} sm={6}><Typography variant="subtitle2">Địa chỉ:</Typography><Typography>{user?.address || '---'}</Typography></Grid>
            <Grid item xs={12} sm={6}><Typography variant="subtitle2">Ngày sinh:</Typography><Typography>{user?.dob || '---'}</Typography></Grid>
            <Grid item xs={12} sm={6}><Typography variant="subtitle2">Số CCCD:</Typography><Typography>{user?.cccd ? user.cccd.replace(/.(?=.{4})/g, '*') : '---'}</Typography></Grid>
            <Grid item xs={12} sm={6}><Typography variant="subtitle2">Quyền:</Typography><Typography>{user?.role}</Typography></Grid>
          </Grid>
        </CardContent>
      </Card>
      <Box sx={{ bgcolor: '#fff', p: 4, borderRadius: 2, boxShadow: 2, mt: 4 }}>
        <Typography variant="h6" gutterBottom fontWeight={700} color="primary">Cập nhật thông tin</Typography>
        <form onSubmit={handleSubmit}>
          <Stack alignItems="center" spacing={2} mb={2}>
            <Avatar src={preview} sx={{ width: 80, height: 80 }} />
            <label>
              <Input type="file" sx={{ display: 'none' }} onChange={handleFileChange} />
              <Button variant="outlined" component="span">Đổi ảnh đại diện</Button>
            </label>
          </Stack>
          <TextField label="Tên" value={name} onChange={e => setName(e.target.value)} fullWidth margin="normal" required />
          <TextField label="Email" value={user?.email} fullWidth margin="normal" disabled />
          <TextField label="Quyền" value={user?.role} fullWidth margin="normal" disabled />
          <TextField label="Họ tên thật" value={fullName} onChange={e => setFullName(e.target.value)} fullWidth margin="normal" />
          <TextField label="Số điện thoại" value={phone} onChange={e => setPhone(e.target.value)} fullWidth margin="normal" />
          <TextField label="Ngày sinh" value={dob} onChange={e => setDob(e.target.value)} fullWidth margin="normal" placeholder="dd/mm/yyyy" />
          <TextField label="Địa chỉ" value={address} onChange={e => setAddress(e.target.value)} fullWidth margin="normal" />
          {user?.email !== 'superadmin@shop.com' && (
            <TextField label="Hồ sơ cá nhân" value={profile} onChange={e => setProfile(e.target.value)} fullWidth margin="normal" multiline minRows={2} />
          )}
          <TextField label="Mật khẩu mới" type="password" value={password} onChange={e => setPassword(e.target.value)} fullWidth margin="normal" />
          <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>Lưu thay đổi</Button>
          {msg && <Typography color={msg.includes('thành công') ? 'success.main' : 'error'} sx={{ mt: 2 }}>{msg}</Typography>}
        </form>
      </Box>
    </Box>
  );
};

export default AdminSettings; 