const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  name: { type: String, required: true },
  shortDesc: { type: String }, // mô tả ngắn
  description: { type: String }, // nội dung chi tiết
  banner: { type: String }, // ảnh banner sự kiện
  images: [{ type: String }], // nhiều ảnh minh họa
  type: { type: String, enum: ['discount', 'freeship', 'combo', 'flashsale', 'ad', 'other'], default: 'discount' },
  eventType: { type: String, enum: ['allUser', 'condition'], default: 'allUser' }, // loại event: phát cho tất cả user hoặc theo điều kiện
  startDate: { type: Date },
  endDate: { type: Date },
  isActive: { type: Boolean, default: true },
  products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  coupons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Coupon' }],
  gifts: [{ type: String }], // danh sách quà tặng (tên, mô tả)
  condition: { type: String }, // điều kiện nhận event
  howToJoin: { type: String }, // cách tham gia
  detailLink: { type: String }, // link chi tiết ngoài (nếu có)
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Event', eventSchema); 