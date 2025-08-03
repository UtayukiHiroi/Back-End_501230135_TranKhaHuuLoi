const mongoose = require('mongoose');

const marqueeSchema = new mongoose.Schema({
  content: { type: String, required: true }, // Nội dung dòng chữ chạy
  order: { type: Number, default: 0 }, // Thứ tự hiển thị
  isActive: { type: Boolean, default: true }, // Có hiển thị hay không
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Marquee', marqueeSchema); 