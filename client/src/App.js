import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import Profile from './pages/Profile';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import NotFound from './pages/NotFound';
import Dashboard from './pages/admin/Dashboard';
import Home from './pages/Home';
import EventDetail from './pages/EventDetail';
import EventAdmin from './pages/admin/EventAdmin';
import About from './pages/About';
import BrandDetail from './pages/BrandDetail';
import OrderSuccess from './pages/OrderSuccess';
import OrderFail from './pages/OrderFail';
import UserCoupons from './pages/UserCoupons';
import QRPayment from './pages/QRPayment';
import { Box, Card, CardContent, Tabs, Tab } from '@mui/material';

function AdminRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<VerifyOTP />} />
      <Route path="/products" element={<ProductList />} />
      <Route path="/products/:id" element={<ProductDetail />} />
      <Route path="/brands/:id" element={<BrandDetail />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/order-success" element={<OrderSuccess />} />
      <Route path="/order-fail" element={<OrderFail />} />
      <Route path="/event/:id" element={<EventDetail />} />
      <Route path="/about" element={<About />} />
      <Route path="/my-coupons" element={<UserCoupons />} />
      <Route path="/qr-payment" element={<QRPayment />} />
      <Route path="/admin/*" element={<AdminRoute><Dashboard /></AdminRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const [tab, setTab] = React.useState(location.pathname === '/register' ? 1 : 0);
  const [authStep, setAuthStep] = React.useState('login'); // 'login', 'register', 'verify'
  const [pendingEmail, setPendingEmail] = React.useState('');
  const [showAuthModal, setShowAuthModal] = React.useState(false);
  
  React.useEffect(() => {
    if (location.pathname === '/login') {
      setTab(0);
      setAuthStep('login');
      setShowAuthModal(true);
    }
    if (location.pathname === '/register') {
      setTab(1);
      setAuthStep('register');
      setShowAuthModal(true);
    }
  }, [location.pathname]);
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!isAdminPage && <Navbar />}
      <Box sx={{ flex: 1 }}>
        {isAdminPage ? (
          <AppRoutes />
        ) : (
          <>
            <Box sx={{ minHeight: '100vh', bgcolor: isAuthPage ? '#eceff1' : undefined, display: isAuthPage ? 'flex' : undefined, alignItems: isAuthPage ? 'center' : undefined, justifyContent: isAuthPage ? 'center' : undefined }}>
              {isAuthPage ? (
                <Card sx={{ maxWidth: 420, mx: 'auto', p: 3, borderRadius: 4, boxShadow: 3 }}>
                  <CardContent>
                    <Tabs value={tab} onChange={(_, v) => setTab(v)} centered sx={{ mb: 2 }}>
                      <Tab label="Đăng nhập" />
                      <Tab label="Đăng ký" />
                    </Tabs>
                    {tab === 0 ? (
                      <Login setTab={setTab} />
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
                  </CardContent>
                </Card>
              ) : (
                <AppRoutes />
              )}
            </Box>
          </>
        )}
      </Box>
      <Footer />
    </Box>
  );
}

export default App;
