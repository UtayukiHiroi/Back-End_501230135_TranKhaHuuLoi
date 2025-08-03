const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  shortDesc: { type: String }, // mô tả ngắn
  description: { type: String },
  image: { type: String }, // ảnh coupon
  condition: { type: String }, // điều kiện nhận coupon
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' }, // liên kết event
  reason: { type: String }, // lý do phát coupon
  couponType: { type: String, enum: ['allUser', 'condition'], default: 'allUser' }, // loại coupon: phát cho tất cả user hoặc theo điều kiện
  eventInfo: { type: String }, // thông tin sự kiện
  type: { type: String, enum: ['all', 'product', 'user'], default: 'all' }, // toàn sàn, theo sản phẩm, theo user
  discountType: { type: String, enum: ['fixed', 'percentage'], default: 'fixed' }, // loại giảm giá: cố định hoặc phần trăm
  value: { type: Number, required: true }, // số tiền hoặc % giảm
  minDiscount: { type: Number, default: 0 }, // số tiền giảm tối thiểu (chỉ áp dụng khi discountType = 'percentage')
  maxDiscount: { type: Number }, // số tiền giảm tối đa (chỉ áp dụng khi discountType = 'percentage')
  minOrderValue: { type: Number, default: 0 }, // giá trị đơn hàng tối thiểu để áp dụng coupon
  quantity: { type: Number, default: 1 }, // số lượng mã còn lại
  startDate: { type: Date },
  endDate: { type: Date },
  products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }], // sản phẩm áp dụng
  users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // user áp dụng
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Coupon', couponSchema); 