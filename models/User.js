const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatar: { type: String },
  fullName: { type: String },
  phone: { type: String },
  dob: { type: String },
  address: { type: String },
  profile: { type: String },
  cccd: { type: String }, // Thêm trường số CCCD
  isVerified: { type: Boolean, default: false }, // Thêm trường xác nhận email
  emailToken: { type: String }, // Mã xác nhận email
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema); 