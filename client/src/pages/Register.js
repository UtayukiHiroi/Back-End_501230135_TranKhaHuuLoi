import React, { useState, useRef, useEffect } from 'react';
import { Container, Typography, TextField, Button, Box, Alert, Grid } from '@mui/material';
import axios from 'axios';
import { Card, CardContent, InputAdornment, IconButton } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import PhoneIcon from '@mui/icons-material/Phone';
import HomeIcon from '@mui/icons-material/Home';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import BadgeIcon from '@mui/icons-material/Badge';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import PlacesAutocomplete from 'react-places-autocomplete';
import { useNavigate } from 'react-router-dom';

const Register = ({ onSuccess, setTab = null, onRegisterSuccess }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [dob, setDob] = useState('');
  const [cccd, setCccd] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const navigate = useNavigate();
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressFetchError, setAddressFetchError] = useState(false);
  const debounceTimeout = useRef(null);

  useEffect(() => {
    // Tự động điền lại thông tin đã nhập gần nhất nếu có
    const saved = JSON.parse(localStorage.getItem('registerHistory') || '{}');
    if (saved) {
      if (saved.name) setName(saved.name);
      if (saved.email) setEmail(saved.email);
      if (saved.phone) setPhone(saved.phone);
      if (saved.address) setAddress(saved.address);
      if (saved.dob) setDob(saved.dob);
      if (saved.cccd) setCccd(saved.cccd);
    }
  }, []);

  const validate = () => {
    const errors = {};
    // Họ tên: chỉ chữ và khoảng trắng, không ký tự đặc biệt/số, tối thiểu 2 từ
    if (!/^([A-Za-zÀ-ỹ\s]{4,})+$/.test(name.trim())) {
      errors.name = 'Họ tên phải là chữ, tối thiểu 4 ký tự, không chứa số/ký tự đặc biệt.';
    }
    // Email
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      errors.email = 'Email không hợp lệ.';
    }
    // Số điện thoại: 10-11 số, bắt đầu bằng 0
    if (!/^0\d{9,10}$/.test(phone)) {
      errors.phone = 'Số điện thoại phải bắt đầu bằng 0, gồm 10-11 số.';
    }
    // Địa chỉ: tối thiểu 6 ký tự
    if (!address || address.trim().length < 6) {
      errors.address = 'Địa chỉ phải tối thiểu 6 ký tự.';
    }
    // CCCD: đúng 12 số
    if (!/^\d{12}$/.test(cccd)) {
      errors.cccd = 'Số CCCD phải đúng 12 số.';
    }
    // Ngày sinh: không để trống
    if (!dob) {
      errors.dob = 'Vui lòng chọn ngày sinh.';
    }
    // Mật khẩu: 8-16 ký tự, có số, chữ thường, chữ in hoa
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{8,16}$/.test(password)) {
      errors.password = 'Mật khẩu 8-16 ký tự, gồm số, chữ thường, chữ in hoa.';
    }
    // Xác nhận mật khẩu
    if (password !== confirmPassword) {
      errors.confirmPassword = 'Mật khẩu xác nhận không khớp!';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    // Lưu lại thông tin đã nhập vào localStorage
    localStorage.setItem('registerHistory', JSON.stringify({ name, email, phone, address, dob, cccd }));
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;
    try {
      await axios.post('/api/auth/register', { name, email, password, phone, address, dob, cccd });
      setPendingEmail(email);
      localStorage.setItem('pendingEmail', email);
      setSuccess('Đăng ký thành công! Vui lòng kiểm tra email để xác thực.');
      
      if (onRegisterSuccess) {
        // Nếu có callback onRegisterSuccess (trong modal), gọi nó
        setTimeout(() => {
          onRegisterSuccess(email);
        }, 1500);
      } else {
        // Nếu không có (trang riêng), chuyển sang trang xác thực OTP
        setTimeout(() => {
          navigate(`/verify-otp?email=${encodeURIComponent(email)}`);
        }, 1500);
      }
    } catch (err) {
      const msg = err?.response?.data?.message || 'Đăng ký thất bại!';
      setError(msg);
    }
  };


  // Hàm fetch gợi ý địa chỉ từ Nominatim
  const fetchAddressSuggestions = async (query) => {
    if (!query || query.length < 4) {
      setAddressSuggestions([]);
      setAddressFetchError(false);
      return;
    }
    setAddressLoading(true);
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    debounceTimeout.current = setTimeout(async () => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&addressdetails=1&countrycodes=vn&limit=5`);
        if (!res.ok) throw new Error('Nominatim error');
        const data = await res.json();
        setAddressSuggestions(data);
        setAddressFetchError(false);
      } catch (e) {
        setAddressSuggestions([]);
        setAddressFetchError(true);
      }
      setAddressLoading(false);
    }, 700);
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 6, mb: 6 }}>
      <Card sx={{ maxWidth: 420, mx: 'auto', p: 3, borderRadius: 4, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h5" align="center" gutterBottom>Đăng ký tài khoản</Typography>
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Tên"
                  fullWidth
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  error={!!fieldErrors.name}
                  helperText={fieldErrors.name}
                  InputProps={{ startAdornment: <InputAdornment position="start"><PersonIcon /></InputAdornment> }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Email"
                  type="email"
                  fullWidth
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  error={!!fieldErrors.email}
                  helperText={fieldErrors.email}
                  autoComplete="email"
                  InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon /></InputAdornment> }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Mật khẩu"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  error={!!fieldErrors.password}
                  helperText={fieldErrors.password}
                  autoComplete="new-password"
                  InputProps={{
                    startAdornment: <InputAdornment position="start"><LockIcon /></InputAdornment>,
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Xác nhận mật khẩu"
                  type={showConfirmPassword ? 'text' : 'password'}
                  fullWidth
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  required
                  error={!!fieldErrors.confirmPassword}
                  helperText={fieldErrors.confirmPassword}
                  autoComplete="new-password"
                  InputProps={{
                    startAdornment: <InputAdornment position="start"><LockIcon /></InputAdornment>,
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Số điện thoại"
                  fullWidth
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  required
                  error={!!fieldErrors.phone}
                  helperText={fieldErrors.phone}
                  autoComplete="tel"
                  InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon /></InputAdornment> }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Số CCCD"
                  fullWidth
                  value={cccd}
                  onChange={e => setCccd(e.target.value)}
                  required
                  error={!!fieldErrors.cccd}
                  helperText={fieldErrors.cccd}
                  InputProps={{ startAdornment: <InputAdornment position="start"><BadgeIcon /></InputAdornment> }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Ngày sinh"
                  type="date"
                  fullWidth
                  value={dob}
                  onChange={e => setDob(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  required
                  error={!!fieldErrors.dob}
                  helperText={fieldErrors.dob}
                  InputProps={{ startAdornment: <InputAdornment position="start"><CalendarTodayIcon /></InputAdornment> }}
                />
              </Grid>
              <Grid item xs={12} sm={6} style={{ position: 'relative' }}>
                <TextField
                  label="Địa chỉ"
                  fullWidth
                  value={address}
                  onChange={e => {
                    setAddress(e.target.value);
                    fetchAddressSuggestions(e.target.value);
                  }}
                  required
                  error={!!fieldErrors.address}
                  helperText={fieldErrors.address}
                  InputProps={{ startAdornment: <InputAdornment position="start"><HomeIcon /></InputAdornment> }}
                  autoComplete="off"
                />
                {/* Gợi ý địa chỉ từ Nominatim */}
                {addressLoading && <div style={{ fontSize: 13, color: '#888', marginTop: 2 }}>Đang tìm kiếm...</div>}
                {addressFetchError && <div style={{ fontSize: 13, color: 'red', marginTop: 2 }}>Không thể gợi ý địa chỉ (quá nhanh hoặc bị chặn). Bạn có thể nhập địa chỉ thủ công.</div>}
                {addressSuggestions.length > 0 && !addressFetchError && (
                  <div style={{
                    position: 'absolute',
                    top: 56, // chiều cao TextField mặc định
                    left: 0,
                    right: 0,
                    background: '#fff',
                    border: '1px solid #1976d2',
                    borderRadius: 6,
                    boxShadow: '0 4px 16px rgba(25, 118, 210, 0.10)',
                    zIndex: 1000,
                    maxHeight: 220,
                    overflowY: 'auto',
                  }}>
                    {addressSuggestions.map(sug => (
                      <div key={sug.place_id}
                        style={{
                          padding: '10px 16px',
                          cursor: 'pointer',
                          borderBottom: '1px solid #f0f0f0',
                          background: '#fff',
                          fontSize: 15,
                          color: '#222',
                          transition: 'background 0.2s',
                        }}
                        onMouseDown={() => {
                          setAddress(sug.display_name);
                          setAddressSuggestions([]);
                        }}
                        onMouseOver={e => e.currentTarget.style.background = '#e3f0fd'}
                        onMouseOut={e => e.currentTarget.style.background = '#fff'}
                      >
                        {sug.display_name}
                      </div>
                    ))}
                  </div>
                )}
              </Grid>
            </Grid>
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mt: 2 }}>{success}</Alert>}
            <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 3, mb: 1 }}>
              Đăng ký
            </Button>
            <Button color="inherit" fullWidth sx={{ mt: 1 }} onClick={() => { if (setTab) setTab(0); }} disabled={!setTab}>
              Đã có tài khoản? Đăng nhập ngay
            </Button>

          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Register; 