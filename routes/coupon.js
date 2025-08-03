const express = require('express');
const router = express.Router();
const { getAllCoupons, getCoupon, createCoupon, updateCoupon, deleteCoupon, getMyCoupons, checkCoupon, applyCoupon } = require('../controllers/couponController');
const { auth, isAdmin } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Ai cũng xem được coupon
router.get('/', getAllCoupons);
router.get('/:id', getCoupon);
// Route lấy coupon của user vẫn cần đăng nhập
router.get('/my', auth, getMyCoupons);
// Chỉ admin mới được thêm/sửa/xóa
router.post('/', auth, isAdmin, upload.single('image'), createCoupon);
router.put('/:id', auth, isAdmin, upload.single('image'), updateCoupon);
router.delete('/:id', auth, isAdmin, deleteCoupon);

// Check coupon cho user
router.post('/check', auth, checkCoupon);

// Áp dụng coupon và tính toán giảm giá
router.post('/apply', auth, applyCoupon);

module.exports = router; 