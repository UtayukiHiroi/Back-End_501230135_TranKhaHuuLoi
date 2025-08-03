const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/dashboardController');
const { auth, isAdmin } = require('../middleware/auth');

// Route lấy thống kê dashboard (chỉ admin mới được truy cập)
router.get('/stats', auth, isAdmin, getDashboardStats);

module.exports = router;
