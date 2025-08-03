import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import Dashboard from './pages/admin/Dashboard';
import NotFound from './pages/NotFound';
import ProductAdmin from './pages/admin/ProductAdmin';
import UserAdmin from './pages/admin/UserAdmin';
import OrderAdmin from './pages/admin/OrderAdmin';

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<ProductList />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/products" element={<ProductList />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/admin" element={<Dashboard />} />
        <Route path="/admin/products" element={<ProductAdmin />} />
        <Route path="/admin/users" element={<UserAdmin />} />
        <Route path="/admin/orders" element={<OrderAdmin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App; 