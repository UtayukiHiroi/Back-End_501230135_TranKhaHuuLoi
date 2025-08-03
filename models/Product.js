const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  image: { type: String },
  images: [{ type: String }], // nhiều ảnh
  price: { type: Number, required: true },
  priceOriginal: { type: Number }, // giá gốc
  priceSale: { type: Number }, // giá sau giảm
  promotion: { type: String }, // khuyến mãi
  quantity: { type: Number, default: 0 }, // số lượng còn lại
  isAvailable: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false }, // Sản phẩm nổi bật
  isBestSeller: { type: Boolean, default: false }, // Sản phẩm bán chạy
  specs: {
    brand: String,
    model: String,
    cpu: String,
    ram: String,
    storage: String,
    gpu: String,
    screen: String,
    os: String,
    battery: String,
    weight: String,
    warranty: String,
    other: String
  },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  coupons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Coupon' }], // khuyến mãi/coupon áp dụng
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null }, // liên kết danh mục
  reviews: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      name: { type: String, required: true },
      rating: { type: Number, required: true },
      comment: { type: String },
      createdAt: { type: Date, default: Date.now },
      isApproved: { type: Boolean, default: false }
    }
  ],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema); 