import React, { useState, useEffect } from 'react';
import { AppBar, Toolbar, Typography, Button, Box, IconButton, Dialog, DialogTitle, DialogContent, Tabs, Tab, Badge, Avatar, Menu, MenuItem, Tooltip, Menu as MuiMenu, ListItemIcon, InputBase, Paper, List, ListItem, ListItemAvatar, ListItemText, Divider } from '@mui/material';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import Login from '../pages/Login';
import Register from '../pages/Register';
import VerifyOTP from '../pages/VerifyOTP';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';
import MegaMenuCategory from './MegaMenuCategory';
import Marquee from './Marquee';

const Navbar = () => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState(0);
  const [authStep, setAuthStep] = useState('login'); // 'login', 'register', 'verify'
  const [pendingEmail, setPendingEmail] = useState('');
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const [anchorEl, setAnchorEl] = useState(null);
  const [categories, setCategories] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [catAnchorEl, setCatAnchorEl] = useState(null);
  const [searchHistory, setSearchHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('searchHistory')) || [];
    } catch {
      return [];
    }
  });
  const [showHistory, setShowHistory] = useState(false);
  const [suggestedProducts, setSuggestedProducts] = useState([]);
  const [suggestLoading, setSuggestLoading] = useState(false);

  // Tự động cập nhật user khi localStorage thay đổi (đa tab hoặc sau đăng nhập/xác thực OTP)
  useEffect(() => {
    const syncUser = () => {
      const userData = localStorage.getItem('user');
      if (userData) {
        try {
          setUser(JSON.parse(userData));
        } catch (error) {
          console.error('Lỗi parse user data:', error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };
    
    // Lắng nghe sự kiện thay đổi user
    window.addEventListener('storage', syncUser);
    window.addEventListener('userChanged', syncUser);
    window.addEventListener('userUpdated', syncUser); // Thêm event mới cho cập nhật avatar
    
    // Kiểm tra và cập nhật ngay khi component mount
    syncUser();
    
    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('userChanged', syncUser);
      window.removeEventListener('userUpdated', syncUser);
    };
  }, []);

  React.useEffect(() => {
    axios.get('/api/categories').then(res => setCategories(res.data.filter(c => c.isActive)));
  }, []);

  useEffect(() => {
    if (searchText.trim().length < 2) {
      setSuggestedProducts([]);
      return;
    }
    setSuggestLoading(true);
    const timeout = setTimeout(async () => {
      try {
        const res = await axios.get(`/api/products?search=${encodeURIComponent(searchText.trim())}`);
        setSuggestedProducts(res.data.slice(0, 8));
      } catch {
        setSuggestedProducts([]);
      }
      setSuggestLoading(false);
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchText]);

  const handleLogout = () => {
    // Xóa tất cả dữ liệu người dùng
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
    localStorage.removeItem('profileHistory');
    
    // Cập nhật state ngay lập tức
    setUser(null);
    setAnchorEl(null);
    
    // Gửi event để các component khác biết user đã đăng xuất
    window.dispatchEvent(new Event('userChanged'));
    
    // Chuyển hướng về trang chủ (không reload để tránh làm gián đoạn admin)
    navigate('/');
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setAuthStep('login');
    setPendingEmail('');
    setTab(0);
  };
  const handleTabChange = (e, newValue) => setTab(newValue);

  // Sau khi đăng nhập thành công từ dialog, kiểm tra role và chuyển hướng
  const handleLoginSuccess = (shouldNavigate = true) => {
    setOpen(false);
    const user = JSON.parse(localStorage.getItem('user'));
    // Gửi custom event để các component khác biết user đã đổi
    window.dispatchEvent(new Event('userChanged'));
    
    // Chỉ navigate khi cần thiết (khi đăng nhập lần đầu)
    if (shouldNavigate && user) {
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }
  };

  // Ẩn các nút khi ở trang /login hoặc /register
  const hideActions = location.pathname === '/login' || location.pathname === '/register';

  const handleCartClick = () => {
    if (!user) {
      navigate('/login');
    } else {
      navigate('/cart');
    }
  };

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  const handleCategoryClick = (event) => {
    setCatAnchorEl(event.currentTarget);
  };
  const handleCategoryClose = () => {
    setCatAnchorEl(null);
  };
  const handleCategorySelect = (catId) => {
    setCatAnchorEl(null);
    navigate(`/products?category=${catId}`);
  };
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchText.trim()) {
      // Lưu vào lịch sử
      let history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
      history = history.filter(item => item !== searchText.trim());
      history.unshift(searchText.trim());
      if (history.length > 10) history = history.slice(0, 10);
      localStorage.setItem('searchHistory', JSON.stringify(history));
      setSearchHistory(history);
      navigate(`/products?search=${encodeURIComponent(searchText.trim())}`);
      setShowHistory(false);
    }
  };
  return (
    <>
      <Marquee />
      <AppBar position="static">
        <Toolbar sx={{ gap: 2, justifyContent: 'space-between' }}>
          {/* Bên trái: Logo + Danh mục */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h6" component={Link} to="/" sx={{ color: 'inherit', textDecoration: 'none', fontWeight: 700, mr: 2 }}>
              HyroiShop
            </Typography>
            {!hideActions && (
              <MegaMenuCategory categories={categories} />
            )}
          </Box>
          {/* Ở giữa: Thanh tìm kiếm */}
          {!hideActions && (
            <Box component="form" onSubmit={handleSearchSubmit} sx={{ display: 'flex', alignItems: 'center', bgcolor: '#fff', borderRadius: 2, boxShadow: 1, px: 1, minWidth: 320, flex: 1, maxWidth: 500, mx: 4, position: 'relative' }}>
              <InputBase
                placeholder="Bạn cần tìm gì?"
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                sx={{ flex: 1, ml: 1 }}
                inputProps={{ 'aria-label': 'search products' }}
                onFocus={() => setShowHistory(true)}
                onBlur={() => setTimeout(() => setShowHistory(false), 200)}
              />
              <IconButton type="submit" sx={{ p: 1 }} aria-label="search">
                <SearchIcon />
              </IconButton>
              {showHistory && searchHistory.length > 0 && (
                <Box sx={{ position: 'absolute', top: 40, left: 0, right: 0, bgcolor: '#fff', border: '1px solid #1976d2', borderRadius: 2, boxShadow: 4, zIndex: 1000 }}>
                  {searchHistory.map((item, idx) => (
                    <Box key={idx} sx={{ px: 2, py: 1, cursor: 'pointer', '&:hover': { bgcolor: '#e3f0fd' } }} onMouseDown={() => { setSearchText(item); setShowHistory(false); }}>
                      {item}
                    </Box>
                  ))}
                  <Box sx={{ px: 2, py: 1, color: 'red', cursor: 'pointer', borderTop: '1px solid #eee' }} onMouseDown={() => { localStorage.removeItem('searchHistory'); setSearchHistory([]); }}>Xóa lịch sử</Box>
                </Box>
              )}
              {searchText.trim().length >= 2 && (suggestLoading || suggestedProducts.length > 0) && (
                <Box sx={{ position: 'absolute', top: 40, left: 0, right: 0, bgcolor: '#fff', border: '1px solid #1976d2', borderRadius: 2, boxShadow: 4, zIndex: 1200, maxHeight: 400, overflowY: 'auto' }}>
                  {suggestLoading && <Box sx={{ px: 2, py: 2, color: '#888' }}>Đang tìm kiếm...</Box>}
                  {!suggestLoading && suggestedProducts.length === 0 && <Box sx={{ px: 2, py: 2, color: '#888' }}>Không tìm thấy sản phẩm phù hợp</Box>}
                  {!suggestLoading && suggestedProducts.map(product => (
                    <ListItem button key={product._id} alignItems="flex-start" onMouseDown={() => { navigate(`/products/${product._id}`); setShowHistory(false); }}>
                      <ListItemAvatar>
                        <Avatar src={product.image || (product.images && product.images[0])} variant="rounded" />
                      </ListItemAvatar>
                      <ListItemText
                        primary={<span style={{ fontWeight: 600 }}>{product.name}</span>}
                        secondary={<span style={{ color: 'red', fontWeight: 700 }}>{(product.price || 0).toLocaleString()}đ</span>}
                      />
                    </ListItem>
                  ))}
                </Box>
              )}
            </Box>
          )}
          {/* Bên phải: Giỏ hàng + User */}
          {!hideActions && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconButton color="inherit" onClick={handleCartClick} sx={{ mr: 1 }}>
                <Badge badgeContent={cart.length} color="error">
                  <ShoppingCartIcon />
                </Badge>
              </IconButton>
              {user ? (
                <>
                  <Tooltip title={user.name || 'Tài khoản'}>
                    <IconButton color="inherit" onClick={handleMenu} sx={{ p: 0, ml: 1 }}>
                      {user.avatar ? (
                        <Avatar src={user.avatar} alt={user.name} />
                      ) : (
                        <Avatar><AccountCircleIcon /></Avatar>
                      )}
                    </IconButton>
                  </Tooltip>
                  <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                    <MenuItem onClick={() => { handleMenuClose(); navigate('/profile'); }}>Trang cá nhân</MenuItem>
                    <MenuItem onClick={() => { handleMenuClose(); navigate('/orders'); }}>Đơn hàng của tôi</MenuItem>
                    <MenuItem onClick={() => { handleMenuClose(); navigate('/my-coupons'); }}>Coupon của tôi</MenuItem>
                    <MenuItem onClick={() => { handleMenuClose(); handleLogout(); }}>Đăng xuất</MenuItem>
                  </Menu>
                </>
              ) : (
                <IconButton color="inherit" onClick={handleOpen}>
                  <AccountCircleIcon />
                </IconButton>
              )}
            </Box>
          )}
        </Toolbar>
      </AppBar>
      <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ textAlign: 'center', p: 2 }}>Tài khoản</DialogTitle>
        <Tabs value={tab} onChange={handleTabChange} centered>
          <Tab label="Đăng nhập" />
          <Tab label="Đăng ký" />
        </Tabs>
        <DialogContent>
          {tab === 0 ? (
            <Login onSuccess={handleLoginSuccess} setTab={setTab} />
          ) : authStep === 'verify' ? (
            <VerifyOTP 
              email={pendingEmail}
              onBack={() => {
                setAuthStep('register');
                setPendingEmail('');
              }}
              onSuccess={() => {
                setAuthStep('login');
                setTab(0);
                setPendingEmail('');
                setOpen(false);
                window.dispatchEvent(new Event('userChanged'));
              }}
            />
          ) : (
            <Register 
              setTab={setTab} 
              onRegisterSuccess={(email) => {
                setPendingEmail(email);
                setAuthStep('verify');
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Navbar; 