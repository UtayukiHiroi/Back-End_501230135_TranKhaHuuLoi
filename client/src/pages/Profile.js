import React, { useEffect, useState } from 'react';
import { Container, Typography, TextField, Button, Avatar, Box, Card, CardContent, Grid, Chip, Input, Stack } from '@mui/material';
import axios from 'axios';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';

const Profile = () => {
  const [user, setUser] = useState({ name: '', avatar: '', email: '', phone: '', address: '', dob: '', cccd: '', isVerified: false });
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [password, setPassword] = useState('');
  const [preview, setPreview] = useState('');
  const [message, setMessage] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [dob, setDob] = useState('');
  const [cccd, setCccd] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);

  useEffect(() => {
    fetchProfile();
    // Tự động điền lại thông tin đã nhập gần nhất nếu có
    const saved = JSON.parse(localStorage.getItem('profileHistory') || '{}');
    if (saved) {
      if (saved.name) setName(saved.name);
      if (saved.phone) setPhone(saved.phone);
      if (saved.address) setAddress(saved.address);
      if (saved.dob) setDob(saved.dob);
    }
  }, []);

  useEffect(() => {
    // Khi user đã fetch xong, tự động điền vào form
    setName(user.name || '');
    setPhone(user.phone || '');
    setAddress(user.address || '');
    setDob(user.dob || '');
  }, [user]);

  const fetchProfile = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } });
    setUser(res.data);
    setPreview(res.data.avatar || '');
    // Không set lại các trường form, để user tự nhập mới
    // setName(res.data.name);
    // setAvatar(res.data.avatar || '');
    // setPhone(res.data.phone || '');
    // setAddress(res.data.address || '');
    // setDob(res.data.dob || '');
    // setCccd(res.data.cccd || '');
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
      setAvatar(reader.result);
    };
    reader.readAsDataURL(file);
    // Tự động upload avatar ngay khi chọn file
    uploadAvatar(file);
  };

  const uploadAvatar = async (file) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setMessage('Vui lòng đăng nhập lại!');
      return;
    }
    
    const formData = new FormData();
    formData.append('avatar', file);
    
    try {
      const res = await axios.put('/api/users/profile', formData, { 
        headers: { 
          Authorization: `Bearer ${token}`, 
          'Content-Type': 'multipart/form-data' 
        } 
      });
      
      if (res.data.success) {
        setMessage(res.data.message || 'Đổi ảnh đại diện thành công!');
        localStorage.setItem('user', JSON.stringify(res.data.user));
        
        // Gửi event để cập nhật avatar trên navbar
        window.dispatchEvent(new Event('userUpdated'));
        
        fetchProfile();
      } else {
        setMessage(res.data.message || 'Lỗi khi đổi ảnh đại diện!');
      }
    } catch (err) {
      console.error('Upload avatar error:', err);
      if (err.response && err.response.status === 401) {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setMessage('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại!');
        // Không reload trang nếu đang ở admin page
        const currentPath = window.location.pathname;
        if (currentPath.startsWith('/admin')) {
          window.dispatchEvent(new Event('userChanged'));
        } else {
          setTimeout(() => window.location.reload(), 2000);
        }
      } else {
        const errorMessage = err.response?.data?.message || 'Lỗi khi đổi ảnh đại diện!';
        setMessage(errorMessage);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    if (!token) {
      setMessage('Vui lòng đăng nhập lại!');
      return;
    }
    
    // Kiểm tra validation cơ bản
    if (!name || !phone || !address || !dob) {
      setMessage('Vui lòng điền đầy đủ thông tin bắt buộc!');
      return;
    }
    
    // Kiểm tra định dạng số điện thoại
    const phoneRegex = /^0\d{9}$/;
    if (!phoneRegex.test(phone)) {
      setMessage('Số điện thoại không hợp lệ. Phải là 10 số, bắt đầu bằng 0.');
      return;
    }
    
    try {
      // Lưu lại thông tin đã nhập vào localStorage
      localStorage.setItem('profileHistory', JSON.stringify({ name, phone, address, dob }));
      
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('phone', phone.trim());
      formData.append('address', address.trim());
      formData.append('dob', dob);
      
      if (password && password.trim()) {
        if (password.length < 6) {
          setMessage('Mật khẩu phải có ít nhất 6 ký tự!');
          return;
        }
        formData.append('password', password);
      }
      
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }
      
      const res = await axios.put('/api/users/profile', formData, { 
        headers: { 
          Authorization: `Bearer ${token}`, 
          'Content-Type': 'multipart/form-data' 
        } 
      });
      
      if (res.data.success) {
        setMessage(res.data.message || 'Cập nhật thành công!');
        setPassword('');
        setAvatarFile(null);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        
        // Gửi event để cập nhật thông tin trên navbar
        window.dispatchEvent(new Event('userUpdated'));
        
        fetchProfile();
      } else {
        setMessage(res.data.message || 'Có lỗi xảy ra khi cập nhật!');
      }
      
    } catch (err) {
      console.error('Update profile error:', err);
      if (err.response && err.response.status === 401) {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setMessage('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại!');
        // Không reload trang nếu đang ở admin page
        const currentPath = window.location.pathname;
        if (currentPath.startsWith('/admin')) {
          window.dispatchEvent(new Event('userChanged'));
        } else {
          setTimeout(() => window.location.reload(), 2000);
        }
      } else {
        const errorMessage = err.response?.data?.message || 'Có lỗi xảy ra khi cập nhật thông tin!';
        setMessage(errorMessage);
      }
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8, mb: 10 }}>
      <Card sx={{ p: 3, borderRadius: 4, boxShadow: 3 }}>
        <Box display="flex" flexDirection="column" alignItems="center" mb={2}>
          <Avatar src={preview} sx={{ width: 100, height: 100, mb: 1, border: '3px solid #1976d2' }} />
          <label>
            <Input type="file" sx={{ display: 'none' }} onChange={handleAvatarChange} />
            <Button variant="outlined" component="span">Đổi ảnh đại diện</Button>
          </label>
          {user.isVerified ? (
            <Chip icon={<VerifiedUserIcon color="primary" />} label="Đã xác thực" color="success" size="small" />
          ) : (
            <Chip label="Chưa xác thực" color="warning" size="small" />
          )}
        </Box>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}><Typography variant="subtitle2">Tên:</Typography><Typography>{user.name}</Typography></Grid>
            <Grid item xs={12} sm={6}><Typography variant="subtitle2">Email:</Typography><Typography>{user.email}</Typography></Grid>
            <Grid item xs={12} sm={6}><Typography variant="subtitle2">Số điện thoại:</Typography><Typography>{user.phone || '---'}</Typography></Grid>
            <Grid item xs={12} sm={6}><Typography variant="subtitle2">Địa chỉ:</Typography><Typography>{user.address || '---'}</Typography></Grid>
            <Grid item xs={12} sm={6}><Typography variant="subtitle2">Ngày sinh:</Typography><Typography>{user.dob || '---'}</Typography></Grid>
            <Grid item xs={12} sm={6}><Typography variant="subtitle2">Số CCCD:</Typography><Typography>{user.cccd ? user.cccd.replace(/.(?=.{4})/g, '*') : '---'}</Typography></Grid>
          </Grid>
        </CardContent>
      </Card>
      <Box mt={4} sx={{ bgcolor: '#fff', p: 4, borderRadius: 2, boxShadow: 2 }}>
        <Typography variant="h6" gutterBottom>Cập nhật thông tin</Typography>
        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField label="Tên" value={name} onChange={e => setName(e.target.value)} fullWidth required />
            <TextField label="Số điện thoại" value={phone} onChange={e => setPhone(e.target.value)} fullWidth required />
            <TextField label="Địa chỉ" value={address} onChange={e => setAddress(e.target.value)} fullWidth required />
            <TextField label="Ngày sinh" type="date" value={dob} onChange={e => setDob(e.target.value)} InputLabelProps={{ shrink: true }} fullWidth required />
            <TextField label="Mật khẩu mới" type="password" value={password} onChange={e => setPassword(e.target.value)} fullWidth />
            <Button type="submit" variant="contained" color="primary" fullWidth>Cập nhật</Button>
          </Stack>
        </form>
        {message && <Typography color={message.includes('thành công') ? 'success.main' : 'error'} mt={2}>{message}</Typography>}
      </Box>
    </Container>
  );
};

export default Profile;