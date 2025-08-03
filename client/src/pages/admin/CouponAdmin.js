import React, { useEffect, useState } from 'react';
import { Container, Typography, Button, Table, TableHead, TableRow, TableCell, TableBody, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Select, MenuItem, Stack, IconButton, Box, CardMedia, Input, Avatar, Chip, Autocomplete } from '@mui/material';
import axios from 'axios';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import dayjs from 'dayjs';
import { useTheme } from '@mui/material/styles';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import AutorenewIcon from '@mui/icons-material/Autorenew';

const CouponAdmin = () => {
  const [coupons, setCoupons] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ code: '', shortDesc: '', description: '', reason: '', image: '', condition: '', event: '', couponType: 'allUser', eventInfo: '', type: 'all', discountType: 'fixed', value: '', minDiscount: '', maxDiscount: '', minOrderValue: '', quantity: 1, startDate: '', endDate: '', isActive: true });
  const [imageFile, setImageFile] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [brand, setBrand] = useState('all');
  const [category, setCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  // Lấy danh sách brand động từ products
  const brands = Array.from(new Set(allProducts.map(p => p.specs?.brand).filter(Boolean)));
  const couponUserTypes = [
    { value: 'allUser', label: 'Phát cho tất cả người dùng' },
    { value: 'condition', label: 'Theo điều kiện' },
  ];

  useEffect(() => {
    fetchCoupons();
    // Lấy danh sách user, sản phẩm, event cho multi-select
    const token = localStorage.getItem('token');
    axios.get('/api/users', { headers: { Authorization: `Bearer ${token}` } }).then(res => setAllUsers(res.data));
    axios.get('/api/products').then(res => setAllProducts(res.data));
    axios.get('/api/categories').then(res => setCategories(res.data));
    axios.get('/api/events').then(res => setAllEvents(res.data));
  }, []);
  const fetchCoupons = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('/api/coupons', { headers: { Authorization: `Bearer ${token}` } });
    setCoupons(res.data);
  };
  const handleOpen = (coupon = null) => {
    setEditing(coupon?._id || null);
    setForm(coupon ? {
      code: coupon.code,
      shortDesc: coupon.shortDesc || '',
      description: coupon.description,
      reason: coupon.reason || '',
      image: coupon.image || '',
      condition: coupon.condition || '',
      event: coupon.event || '',
      couponType: coupon.couponType || 'allUser',
      eventInfo: coupon.eventInfo || '',
      type: coupon.type,
      discountType: coupon.discountType || 'fixed',
      value: coupon.value,
      minDiscount: coupon.minDiscount || '',
      maxDiscount: coupon.maxDiscount || '',
      minOrderValue: coupon.minOrderValue || '',
      quantity: coupon.quantity,
      startDate: coupon.startDate ? dayjs(coupon.startDate).format('YYYY-MM-DD') : '',
      endDate: coupon.endDate ? dayjs(coupon.endDate).format('YYYY-MM-DD') : '',
      isActive: coupon.isActive,
      users: coupon.users || [],
      products: coupon.products || []
    } : { code: '', shortDesc: '', description: '', reason: '', image: '', condition: '', event: '', couponType: 'allUser', eventInfo: '', type: 'all', discountType: 'fixed', value: '', minDiscount: '', maxDiscount: '', minOrderValue: '', quantity: 1, startDate: '', endDate: '', isActive: true, users: [], products: [] });
    setImageFile(null);
    setOpen(true);
  };
  const handleClose = () => { setOpen(false); setEditing(null); };
  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };
  const handleImageChange = e => {
    const file = e.target.files[0];
    if (file) setImageFile(file);
  };
  const handleUserChange = (e, value) => {
    setForm(f => ({ ...f, users: value.map(u => u._id) }));
  };
  const handleProductChange = (e, value) => {
    setForm(f => ({ ...f, products: value.map(p => p._id) }));
  };
  const handleSubmit = async e => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const formData = new FormData();
    
    // Chỉ thêm các trường có giá trị hợp lệ
    Object.entries(form).forEach(([k, v]) => {
      // Bỏ qua các trường users và products, sẽ xử lý riêng
      if (k === 'users' || k === 'products') return;
      
      // Chỉ thêm nếu có giá trị
      if (v !== '' && v !== null && v !== undefined) {
        formData.append(k, v);
      }
    });
    
    if (imageFile) formData.append('image', imageFile);
    
    // Xử lý users và products riêng
    if (form.users && Array.isArray(form.users) && form.users.length > 0) {
      formData.append('users', JSON.stringify(form.users));
    }
    if (form.products && Array.isArray(form.products) && form.products.length > 0) {
      formData.append('products', JSON.stringify(form.products));
    }
    
    try {
      if (editing) {
        await axios.put(`/api/coupons/${editing}`, formData, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
      } else {
        await axios.post('/api/coupons', formData, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
      }
      setOpen(false);
      fetchCoupons();
    } catch (error) {
      console.error('Lỗi khi lưu coupon:', error);
      alert('Có lỗi xảy ra khi lưu coupon!');
    }
  };
  const handleDelete = async id => {
    if (!window.confirm('Xác nhận xóa coupon?')) return;
    const token = localStorage.getItem('token');
    await axios.delete(`/api/coupons/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    fetchCoupons();
  };
  const randomCouponCode = () => {
    // Random 8 ký tự chữ hoa + số
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    return code;
  };
  // Lọc user chỉ lấy role 'user', 'vip', 'staff' (không lấy admin/superadmin)
  const filteredUsers = allUsers.filter(u => ['user', 'vip', 'staff'].includes(u.role));
  // Lọc sản phẩm theo brand/category
  const filteredProducts = allProducts.filter(p =>
    (brand === 'all' || p.specs?.brand === brand) &&
    (category === 'all' || (p.category && (p.category._id === category || p.category === category)))
  );
  return (
    <Container sx={{ mt: 8, mb: 10 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" fontWeight={700}>Quản lý mã giảm giá (Coupon)</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()}>Thêm mã</Button>
      </Stack>
      <Box sx={{ overflowX: 'auto', boxShadow: 2, borderRadius: 2, bgcolor: '#fff' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#e3eafc' }}>
            <TableRow>
              <TableCell>Ảnh</TableCell>
              <TableCell>Mã</TableCell>
              <TableCell>Mô tả</TableCell>
              <TableCell>Điều kiện</TableCell>
              <TableCell>Sự kiện</TableCell>
              <TableCell>Loại</TableCell>
              <TableCell>Loại giảm giá</TableCell>
              <TableCell>Giá trị</TableCell>
              <TableCell>Đơn tối thiểu</TableCell>
              <TableCell>Số lượng</TableCell>
              <TableCell>Hiệu lực</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell>Hành động</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {coupons.map(coupon => (
              <TableRow key={coupon._id} hover>
                <TableCell>{coupon.image && <Avatar src={coupon.image} variant="rounded" />}</TableCell>
                <TableCell>{coupon.code}</TableCell>
                <TableCell>{coupon.description}</TableCell>
                <TableCell>{coupon.condition}</TableCell>
                <TableCell>{coupon.eventInfo}</TableCell>
                <TableCell>{coupon.type === 'all' ? 'Toàn sàn' : coupon.type === 'product' ? 'Theo sản phẩm' : 'Theo user'}</TableCell>
                <TableCell>
                  <Chip 
                    label={coupon.discountType === 'percentage' ? 'Phần trăm' : 'Cố định'} 
                    color={coupon.discountType === 'percentage' ? 'primary' : 'secondary'} 
                    size="small" 
                  />
                </TableCell>
                <TableCell>
                  {coupon.discountType === 'percentage' 
                    ? `${coupon.value}%` 
                    : `${coupon.value?.toLocaleString('vi-VN')}đ`
                  }
                  {coupon.discountType === 'percentage' && coupon.minDiscount && (
                    <Typography variant="caption" display="block" color="text.secondary">
                      Tối thiểu: {coupon.minDiscount.toLocaleString('vi-VN')}đ
                    </Typography>
                  )}
                  {coupon.discountType === 'percentage' && coupon.maxDiscount && (
                    <Typography variant="caption" display="block" color="text.secondary">
                      Tối đa: {coupon.maxDiscount.toLocaleString('vi-VN')}đ
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  {coupon.minOrderValue > 0 
                    ? `${coupon.minOrderValue.toLocaleString('vi-VN')}đ` 
                    : 'Không giới hạn'
                  }
                </TableCell>
                <TableCell>{coupon.quantity}</TableCell>
                <TableCell>{coupon.startDate ? dayjs(coupon.startDate).format('DD/MM/YYYY') : ''} - {coupon.endDate ? dayjs(coupon.endDate).format('DD/MM/YYYY') : ''}</TableCell>
                <TableCell>{coupon.isActive ? 'Đang hoạt động' : 'Ngừng'}</TableCell>
                <TableCell>
                  <IconButton onClick={() => handleOpen(coupon)}><EditIcon /></IconButton>
                  <IconButton color="error" onClick={() => handleDelete(coupon._id)}><DeleteIcon /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Chỉnh sửa mã giảm giá' : 'Thêm mã giảm giá'}</DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <TextField label="Mã" name="code" value={form.code} onChange={handleChange} fullWidth required disabled={!!editing} />
                {!editing && (
                  <IconButton title="Random mã" onClick={() => setForm(f => ({ ...f, code: randomCouponCode() }))} sx={{ ml: 1 }}>
                    <AutorenewIcon />
                  </IconButton>
                )}
                {!editing && (
                  <IconButton title="Copy mã" onClick={() => {navigator.clipboard.writeText(form.code)}} sx={{ ml: 1 }}>
                    <ContentCopyIcon />
                  </IconButton>
                )}
              </Box>
              <TextField label="Mô tả ngắn" name="shortDesc" value={form.shortDesc} onChange={handleChange} fullWidth />
              <TextField label="Mô tả" name="description" value={form.description} onChange={handleChange} fullWidth />
              <TextField label="Lý do phát coupon" name="reason" value={form.reason} onChange={handleChange} fullWidth />
              <Box>
                <label htmlFor="coupon-image-upload">
                  <Input id="coupon-image-upload" type="file" sx={{ display: 'none' }} onChange={handleImageChange} />
                  <Button variant="outlined" component="span">Chọn ảnh coupon</Button>
                </label>
                {(imageFile && URL.createObjectURL(imageFile)) ? (
                  <Avatar src={URL.createObjectURL(imageFile)} variant="rounded" sx={{ ml: 2 }} />
                ) : (form.image && <Avatar src={form.image} variant="rounded" sx={{ ml: 2 }} />)}
              </Box>
              <TextField label="Điều kiện nhận" name="condition" value={form.condition} onChange={handleChange} fullWidth />
              <Select name="event" value={form.event} onChange={handleChange} fullWidth>
                <MenuItem value="">Không liên kết event</MenuItem>
                {allEvents.map(ev => <MenuItem key={ev._id} value={ev._id}>{ev.name}</MenuItem>)}
              </Select>
              <Select name="couponType" value={form.couponType} onChange={handleChange} fullWidth>
                {couponUserTypes.map(t => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
              </Select>
              <TextField label="Thông tin sự kiện" name="eventInfo" value={form.eventInfo} onChange={handleChange} fullWidth />
              <Select name="type" value={form.type} onChange={handleChange} fullWidth>
                <MenuItem value="all">Toàn sàn</MenuItem>
                <MenuItem value="product">Theo sản phẩm</MenuItem>
                <MenuItem value="user">Theo user</MenuItem>
              </Select>
              {form.type === 'user' && (
                <Autocomplete
                  multiple
                  options={filteredUsers}
                  getOptionLabel={option => option.name + ' - ' + option.email}
                  value={filteredUsers.filter(u => form.users?.includes(u._id))}
                  onChange={handleUserChange}
                  renderInput={params => <TextField {...params} label="Chọn user áp dụng" margin="normal" />}
                  isOptionEqualToValue={(option, value) => option._id === value._id}
                />
              )}
              {form.type === 'product' && (
                <>
                  <Stack direction="row" spacing={2} mb={1}>
                    <Autocomplete
                      options={brands}
                      value={brand}
                      onChange={(_, v) => setBrand(v || 'all')}
                      renderInput={params => <TextField {...params} label="Chọn thương hiệu" margin="normal" />}
                      freeSolo
                    />
                    <Autocomplete
                      options={[{ _id: 'all', name: 'Tất cả' }, ...categories]}
                      getOptionLabel={option => option.name}
                      value={categories.find(c => c._id === category) || { _id: 'all', name: 'Tất cả' }}
                      onChange={(_, v) => setCategory(v?._id || 'all')}
                      renderInput={params => <TextField {...params} label="Chọn loại sản phẩm" margin="normal" />}
                    />
                  </Stack>
                  <Autocomplete
                    multiple
                    options={filteredProducts}
                    getOptionLabel={option => option.name}
                    value={filteredProducts.filter(p => form.products?.includes(p._id))}
                    onChange={handleProductChange}
                    renderInput={params => <TextField {...params} label="Chọn sản phẩm áp dụng" margin="normal" />}
                    isOptionEqualToValue={(option, value) => option._id === value._id}
                  />
                </>
              )}
              <Select name="discountType" value={form.discountType} onChange={handleChange} fullWidth>
                <MenuItem value="fixed">Giảm giá cố định (VNĐ)</MenuItem>
                <MenuItem value="percentage">Giảm giá theo phần trăm (%)</MenuItem>
              </Select>
              <TextField 
                label={form.discountType === 'percentage' ? 'Phần trăm giảm (%)' : 'Số tiền giảm (VNĐ)'} 
                name="value" 
                value={form.value} 
                onChange={handleChange} 
                fullWidth 
                required 
                type="number" 
                helperText={form.discountType === 'percentage' ? 'Nhập số từ 1-100' : 'Nhập số tiền giảm'}
              />
              {form.discountType === 'percentage' && (
                <>
                  <TextField 
                    label="Số tiền giảm tối thiểu (VNĐ)" 
                    name="minDiscount" 
                    value={form.minDiscount} 
                    onChange={handleChange} 
                    fullWidth 
                    type="number" 
                    helperText="Để trống nếu không có giới hạn tối thiểu"
                  />
                  <TextField 
                    label="Số tiền giảm tối đa (VNĐ)" 
                    name="maxDiscount" 
                    value={form.maxDiscount} 
                    onChange={handleChange} 
                    fullWidth 
                    type="number" 
                    helperText="Để trống nếu không có giới hạn tối đa"
                  />
                </>
              )}
              <TextField 
                label="Giá trị đơn hàng tối thiểu (VNĐ)" 
                name="minOrderValue" 
                value={form.minOrderValue} 
                onChange={handleChange} 
                fullWidth 
                type="number" 
                helperText="Để trống hoặc 0 nếu không có giới hạn"
              />
              <TextField label="Số lượng" name="quantity" value={form.quantity} onChange={handleChange} fullWidth type="number" />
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

export default CouponAdmin; 