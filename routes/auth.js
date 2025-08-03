const express = require('express');
const router = express.Router();
const { register, login, me, forgotPassword, verifyEmail, resetPassword, resendOTP } = require('../controllers/authController');
const { auth } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', auth, me);
router.post('/forgot-password', forgotPassword);
router.post('/verify-email', verifyEmail);
router.post('/resend-otp', resendOTP);
router.post('/reset-password', resetPassword);

module.exports = router; 