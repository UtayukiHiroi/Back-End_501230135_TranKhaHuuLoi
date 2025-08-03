const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const fetch = require('node-fetch'); // Thêm ở đầu file

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, address, dob, cccd } = req.body;
    // Validate định dạng email
    const emailRegex = /^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Email không hợp lệ.' });
    }
    // Validate số điện thoại Việt Nam (10 số, bắt đầu bằng 0)
    const phoneRegex = /^0\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ message: 'Số điện thoại không hợp lệ. Phải là 10 số, bắt đầu bằng 0.' });
    }
    // Validate CCCD (12 số, hoặc 9 số cho CMND cũ)
    const cccdRegex = /^(\d{12}|\d{9})$/;
    if (!cccdRegex.test(cccd)) {
      return res.status(400).json({ message: 'CCCD/CMND không hợp lệ. Phải là 12 số (CCCD) hoặc 9 số (CMND cũ).' });
    }
    // Kiểm tra địa chỉ thực bằng OpenStreetMap Nominatim
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`;
    const geoRes = await fetch(nominatimUrl, { headers: { 'User-Agent': 'projectt2/1.0' } });
    const geoData = await geoRes.json();
    if (!geoData || geoData.length === 0) {
      return res.status(400).json({ message: 'Địa chỉ không hợp lệ hoặc không tồn tại trên bản đồ. Vui lòng nhập lại.' });
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (!existingUser.isVerified) {
        // Nếu user chưa xác thực, xóa user cũ để cho phép đăng ký lại
        await User.deleteOne({ email });
      } else {
        return res.status(400).json({ message: 'Email đã tồn tại' });
      }
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const emailToken = Math.floor(100000 + Math.random() * 900000).toString();
    const user = new User({ name, email, password: hashedPassword, phone, address, dob, cccd, isVerified: false, emailToken });
    await user.save();
    // Gửi email xác nhận thực tế bằng nodemailer
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Mã xác thực đăng ký tài khoản',
        text: `Chào mừng bạn đến với HyroiShop!\n\nMã xác thực của bạn là: ${emailToken}\n\nChúc bạn mua sắm vui vẻ!`,
      });
    } catch (mailErr) {
      await User.findByIdAndDelete(user._id); // rollback nếu gửi mail lỗi
      return res.status(500).json({ message: 'Không gửi được email xác thực. Vui lòng thử lại.' });
    }
    res.status(201).json({ message: 'Đăng ký thành công. Vui lòng kiểm tra email để xác nhận tài khoản.' });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { email, token } = req.body;
    console.log('[VERIFY EMAIL] email:', email, 'token:', token);
    const user = await User.findOne({ email });
    if (!user) {
      console.log('[VERIFY EMAIL] Không tìm thấy user');
      return res.status(404).json({ message: 'Không tìm thấy user' });
    }
    console.log('[VERIFY EMAIL] user trước xác thực:', user);
    if (user.isVerified) {
      const jwtToken = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
      console.log('[VERIFY EMAIL] User đã xác thực, trả về token');
      return res.json({ message: 'Tài khoản đã xác thực.', user, token: jwtToken });
    }
    if (user.emailToken === token) {
      user.isVerified = true;
      user.emailToken = undefined;
      try {
        await user.save();
        console.log('[VERIFY EMAIL] user sau khi xác thực:', user);
      } catch (saveErr) {
        console.error('[VERIFY EMAIL] Lỗi khi lưu user:', saveErr);
        return res.status(500).json({ message: 'Lỗi khi lưu user', error: saveErr.message });
      }
      const jwtToken = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
      console.log('[VERIFY EMAIL] Xác thực thành công, user.isVerified:', user.isVerified);
      return res.json({ message: 'Xác thực email thành công!', user, token: jwtToken });
    } else {
      console.log('[VERIFY EMAIL] Mã xác nhận không đúng. user.emailToken:', user.emailToken, 'token:', token);
      return res.status(400).json({ message: 'Mã xác nhận không đúng.' });
    }
  } catch (err) {
    console.error('[VERIFY EMAIL] Lỗi server:', err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Sai email hoặc mật khẩu' });
    if (!user.isVerified) return res.status(403).json({ message: 'Tài khoản chưa xác thực OTP/email. Vui lòng kiểm tra email để xác thực.' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Sai email hoặc mật khẩu' });
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'Không tìm thấy user' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email, phone } = req.body;
    const user = await User.findOne(email ? { email } : { phone });
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1h
    await user.save();
    // TODO: Gửi email hoặc SMS thật ở đây
    console.log('Mã khôi phục:', resetToken); // Thay bằng gửi email thực tế
    res.json({ message: 'Đã gửi mã khôi phục!' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, phone, token, newPassword } = req.body;
    const user = await User.findOne(email ? { email } : { phone });
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    if (!user.resetPasswordToken || user.resetPasswordToken !== token || user.resetPasswordExpires < Date.now()) {
      return res.status(400).json({ message: 'Mã khôi phục không hợp lệ hoặc đã hết hạn' });
    }
    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    res.json({ message: 'Đặt lại mật khẩu thành công!' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.resendOTP = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy tài khoản với email này' });
    }
    
    if (user.isVerified) {
      return res.status(400).json({ message: 'Tài khoản đã được xác thực' });
    }
    
    // Tạo mã OTP mới
    const emailToken = Math.floor(100000 + Math.random() * 900000).toString();
    user.emailToken = emailToken;
    await user.save();
    
    // Gửi email OTP mới
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Mã xác thực mới - HyroiShop',
        text: `Mã xác thực mới của bạn là: ${emailToken}\n\nChúc bạn mua sắm vui vẻ!`,
      });
      
      res.json({ message: 'Đã gửi lại mã OTP thành công!' });
    } catch (mailErr) {
      console.error('Lỗi gửi email:', mailErr);
      res.status(500).json({ message: 'Không thể gửi email. Vui lòng thử lại.' });
    }
  } catch (err) {
    console.error('Resend OTP error:', err);
    res.status(500).json({ message: 'Lỗi server' });
  }
}; 