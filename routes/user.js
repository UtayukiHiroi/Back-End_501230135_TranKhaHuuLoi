const express = require('express');
const router = express.Router();
const { getAllUsers, getUser, updateUser, deleteUser, promoteToAdmin, updateProfile } = require('../controllers/userController');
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

// Route cụ thể phải đặt trước route có tham số động
router.put('/profile', auth, upload.single('avatar'), updateProfile);
router.put('/promote/:id', auth, isAdmin, promoteToAdmin);

// Routes cho admin quản lý users
router.get('/', auth, isAdmin, getAllUsers);
router.get('/:id', auth, isAdmin, getUser);
router.put('/:id', auth, isAdmin, upload.single('avatar'), updateUser);
router.delete('/:id', auth, isAdmin, deleteUser);

module.exports = router; 