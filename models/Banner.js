const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  images: [{ type: String, required: true }], // Mảng đường dẫn ảnh banner
  title: { type: String }, // Tiêu đề banner (tùy chọn)
  link: { type: String }, // Link khi click vào banner (tùy chọn)
  order: { type: Number, default: 0 }, // Thứ tự hiển thị
  isActive: { type: Boolean, default: true }, // Có hiển thị hay không
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Banner', bannerSchema); 