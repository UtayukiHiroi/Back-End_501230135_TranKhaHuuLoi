import React, { useEffect } from 'react';
import { Box, Typography, Drawer, List, ListItem, ListItemIcon, ListItemText, AppBar, Toolbar, Button, Avatar, Menu, MenuItem, Tooltip, IconButton, Card, CardContent, Chip, Grid } from '@mui/material';
import DashboardStats from '../../components/DashboardStats';
import InventoryIcon from '@mui/icons-material/Inventory';
import PeopleIcon from '@mui/icons-material/People';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import LogoutIcon from '@mui/icons-material/Logout';
import { Link, useNavigate, Routes, Route, useLocation } from 'react-router-dom';
import ProductAdmin from './ProductAdmin';
import UserAdmin from './UserAdmin';
import OrderAdmin from './OrderAdmin';
import CouponAdmin from './CouponAdmin';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AdminSettings from './Settings';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import HomeIcon from '@mui/icons-material/Home';
import EventIcon from '@mui/icons-material/Event';
import EventAdmin from './EventAdmin';
import BannerAdmin from './BannerAdmin';
import BrandAdmin from './BrandAdmin';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import BrandingWatermarkIcon from '@mui/icons-material/BrandingWatermark';
import MarqueeAdmin from './MarqueeAdmin';
import AnnouncementIcon from '@mui/icons-material/Announcement';
import CategoryAdmin from './CategoryAdmin';
import CommentAdmin from './CommentAdmin';
import CommentIcon from '@mui/icons-material/Comment';

const drawerWidth = 220;

const menu = [
  { text: 'Quản lý sản phẩm', icon: <InventoryIcon />, link: '/admin/products' },
  { text: 'Quản lý danh mục', icon: <InventoryIcon />, link: '/admin/categories' },
  { text: 'Quản lý thương hiệu', icon: <BrandingWatermarkIcon />, link: '/admin/brands' },
  { text: 'Quản lý banner', icon: <PhotoLibraryIcon />, link: '/admin/banners' },
  { text: 'Quản lý dòng chữ chạy', icon: <AnnouncementIcon />, link: '/admin/marquees' },
  { text: 'Quản lý người dùng', icon: <PeopleIcon />, link: '/admin/users' },
  { text: 'Quản lý đơn hàng', icon: <ShoppingCartIcon />, link: '/admin/orders' },
  { text: 'Quản lý khuyến mãi/Coupon', icon: <AdminPanelSettingsIcon />, link: '/admin/coupons' },
  { text: 'Quản lý sự kiện/Event', icon: <EventIcon />, link: '/admin/events' },
  { text: 'Quản lý bình luận', icon: <CommentIcon />, link: '/admin/comments' },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const user = JSON.parse(localStorage.getItem('user'));
  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  useEffect(() => {
    const checkAuth = () => {
      const user = JSON.parse(localStorage.getItem('user'));
      const token = localStorage.getItem('token');
      if (!user || !token || user.role !== 'admin') {
        navigate('/', { replace: true });
      }
    };
    
    // Chỉ kiểm tra khi component mount lần đầu
    checkAuth();
    
    // Lắng nghe event userChanged để kiểm tra lại khi user logout
    const handleUserChanged = () => {
      const user = JSON.parse(localStorage.getItem('user'));
      const token = localStorage.getItem('token');
      if (!user || !token) {
        navigate('/', { replace: true });
      }
    };
    
    window.addEventListener('userChanged', handleUserChanged);
    
    return () => {
      window.removeEventListener('userChanged', handleUserChanged);
    };
  }, [navigate]);
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f4f6f8' }}>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box', bgcolor: '#1976d2', color: '#fff', borderRadius: '0 24px 24px 0', boxShadow: 4 },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            <ListItem button component={Link} to="/admin" sx={{ color: '#fff', mb: 1, bgcolor: '#1565c0', borderRadius: 2 }}>
              <ListItemIcon sx={{ color: '#fff' }}><HomeIcon /></ListItemIcon>
              <ListItemText primary={<Typography fontWeight={700}>Welcome to Admin</Typography>} />
            </ListItem>
            {menu.map(item => (
              <ListItem button key={item.text} component={Link} to={item.link} sx={{ color: '#fff', mb: 1, borderRadius: 2, '&:hover': { bgcolor: '#2196f3', color: '#fff', boxShadow: 2 } }}>
                <ListItemIcon sx={{ color: '#fff' }}>{item.icon}</ListItemIcon>
                <ListItemText primary={<Typography fontWeight={600}>{item.text}</Typography>} />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 0, bgcolor: '#f4f6fb', minHeight: '100vh' }}>
        <AppBar position="static" sx={{ bgcolor: '#1565c0', boxShadow: 0, borderRadius: '0 0 24px 24px' }}>
          <Toolbar sx={{ justifyContent: 'space-between' }}>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: 1 }}>
              <Box component={Link} to="/admin" sx={{ color: '#fff', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 1 }}>
                <HomeIcon sx={{ fontSize: 32 }} />
                Welcome to Admin
              </Box>
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Tooltip title={user?.role === 'admin' ? 'Admin' : 'User'}>
                <span>
                  {user?.avatar ? (
                    <Avatar src={user.avatar} alt={user.name} onClick={handleMenu} sx={{ cursor: 'pointer' }} />
                  ) : (
                    <Avatar onClick={handleMenu} sx={{ cursor: 'pointer' }}>
                      <AccountCircleIcon />
                    </Avatar>
                  )}
                  {user?.role === 'admin' && <AdminPanelSettingsIcon sx={{ color: '#fff', ml: 1 }} />}
                </span>
              </Tooltip>
              <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
                <MenuItem disabled>
                  <Box>
                    <Typography fontWeight={600}>{user?.name}</Typography>
                    <Typography fontSize={13}>{user?.email}</Typography>
                  </Box>
                </MenuItem>
                <MenuItem onClick={() => { handleClose(); navigate('/admin/settings'); }}>Cài đặt</MenuItem>
                <MenuItem onClick={handleLogout}>Đăng xuất</MenuItem>
              </Menu>
            </Box>
          </Toolbar>
        </AppBar>
        <Box sx={{ p: 4 }}>
          <Routes>
            <Route path="products" element={<ProductAdmin />} />
            <Route path="categories" element={<CategoryAdmin />} />
            <Route path="brands" element={<BrandAdmin />} />
            <Route path="banners" element={<BannerAdmin />} />
            <Route path="marquees" element={<MarqueeAdmin />} />
            <Route path="users" element={<UserAdmin />} />
            <Route path="orders" element={<OrderAdmin />} />
            <Route path="coupons" element={<CouponAdmin />} />
            <Route path="events" element={<EventAdmin />} />
            <Route path="comments" element={<CommentAdmin />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route index element={<DashboardStats />} />
          </Routes>
        </Box>
      </Box>
    </Box>
  );
};

export default Dashboard; 