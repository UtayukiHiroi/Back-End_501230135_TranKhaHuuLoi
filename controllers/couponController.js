const Coupon = require('../models/Coupon');

exports.createCoupon = async (req, res) => {
  try {
    const data = req.body;
    if (req.file) {
      data.image = '/uploads/' + req.file.filename;
    }
    // Chỉ giữ lại các trường cần thiết, ép kiểu value, quantity nếu có
    if (data.value) data.value = Number(data.value);
    if (data.quantity) data.quantity = Number(data.quantity);
    if (data.minDiscount) data.minDiscount = Number(data.minDiscount);
    if (data.maxDiscount) data.maxDiscount = Number(data.maxDiscount);
    if (data.minOrderValue) data.minOrderValue = Number(data.minOrderValue);
    
    // Xử lý các trường rỗng
    if (data.minDiscount === '' || data.minDiscount === 0) delete data.minDiscount;
    if (data.maxDiscount === '' || data.maxDiscount === 0) delete data.maxDiscount;
    if (data.minOrderValue === '' || data.minOrderValue === 0) delete data.minOrderValue;
    
    // Xử lý trường users và products
    if (typeof data.users === 'string') {
      if (data.users === '' || data.users === '[]') {
        data.users = [];
      } else {
        try { data.users = JSON.parse(data.users); } catch { data.users = []; }
      }
    }
    if (typeof data.products === 'string') {
      if (data.products === '' || data.products === '[]') {
        data.products = [];
      } else {
        try { data.products = JSON.parse(data.products); } catch { data.products = []; }
      }
    }
    
    // Xóa các trường rỗng để tránh lỗi cast
    if (!data.users || data.users.length === 0) delete data.users;
    if (!data.products || data.products.length === 0) delete data.products;
    if (data.event === '' || data.event === undefined) delete data.event;
    
    const coupon = new Coupon(data);
    await coupon.save();
    res.status(201).json(coupon);
  } catch (err) {
    console.error('Coupon create error:', err);
    res.status(500).json({ message: 'Lỗi tạo coupon', error: err.message, stack: err.stack });
  }
};

exports.getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().populate('products').populate('users');
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi lấy danh sách coupon' });
  }
};

exports.getCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id).populate('products').populate('users');
    if (!coupon) return res.status(404).json({ message: 'Không tìm thấy coupon' });
    res.json(coupon);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi lấy coupon' });
  }
};

exports.updateCoupon = async (req, res) => {
  try {
    const data = req.body;
    if (req.file) {
      data.image = '/uploads/' + req.file.filename;
    }
    
    // Xử lý các trường số
    if (data.value) data.value = Number(data.value);
    if (data.quantity) data.quantity = Number(data.quantity);
    if (data.minDiscount) data.minDiscount = Number(data.minDiscount);
    if (data.maxDiscount) data.maxDiscount = Number(data.maxDiscount);
    if (data.minOrderValue) data.minOrderValue = Number(data.minOrderValue);
    
    // Xử lý các trường rỗng
    if (data.minDiscount === '' || data.minDiscount === 0) delete data.minDiscount;
    if (data.maxDiscount === '' || data.maxDiscount === 0) delete data.maxDiscount;
    if (data.minOrderValue === '' || data.minOrderValue === 0) delete data.minOrderValue;
    
    // Xử lý trường users và products
    if (typeof data.users === 'string') {
      if (data.users === '' || data.users === '[]') {
        data.users = [];
      } else {
        try { data.users = JSON.parse(data.users); } catch { data.users = []; }
      }
    }
    if (typeof data.products === 'string') {
      if (data.products === '' || data.products === '[]') {
        data.products = [];
      } else {
        try { data.products = JSON.parse(data.products); } catch { data.products = []; }
      }
    }
    
    // Xóa các trường rỗng để tránh lỗi cast
    if (!data.users || data.users.length === 0) delete data.users;
    if (!data.products || data.products.length === 0) delete data.products;
    if (data.event === '' || data.event === undefined) delete data.event;
    
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!coupon) return res.status(404).json({ message: 'Không tìm thấy coupon' });
    res.json(coupon);
  } catch (err) {
    console.error('Coupon update error:', err);
    res.status(500).json({ message: 'Lỗi cập nhật coupon', error: err.message });
  }
};

exports.deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ message: 'Không tìm thấy coupon' });
    res.json({ message: 'Xóa coupon thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi xóa coupon' });
  }
};

// Hàm tính toán số tiền giảm giá
const calculateDiscount = (coupon, orderValue) => {
  if (orderValue < coupon.minOrderValue) {
    return {
      isValid: false,
      message: `Đơn hàng tối thiểu ${coupon.minOrderValue.toLocaleString('vi-VN')}đ để áp dụng mã này`
    };
  }

  let discountAmount = 0;

  if (coupon.discountType === 'fixed') {
    // Giảm giá cố định
    discountAmount = coupon.value;
  } else if (coupon.discountType === 'percentage') {
    // Giảm giá theo phần trăm
    discountAmount = (orderValue * coupon.value) / 100;
    
    // Áp dụng số tiền giảm tối thiểu
    if (coupon.minDiscount && discountAmount < coupon.minDiscount) {
      discountAmount = coupon.minDiscount;
    }
    
    // Áp dụng số tiền giảm tối đa
    if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
      discountAmount = coupon.maxDiscount;
    }
  }

  // Không được giảm quá giá trị đơn hàng
  if (discountAmount > orderValue) {
    discountAmount = orderValue;
  }

  return {
    isValid: true,
    discountAmount: Math.round(discountAmount),
    finalAmount: orderValue - Math.round(discountAmount)
  };
};

exports.checkCoupon = async (req, res) => {
  try {
    const { code, userId, productId, orderValue } = req.body;
    const now = new Date();
    const coupon = await Coupon.findOne({ code, isActive: true, startDate: { $lte: now }, endDate: { $gte: now } });
    
    if (!coupon) return res.status(404).json({ message: 'Mã không hợp lệ hoặc hết hạn' });
    if (coupon.quantity <= 0) return res.status(400).json({ message: 'Mã đã hết lượt sử dụng' });
    if (coupon.type === 'user' && (!userId || !coupon.users.includes(userId))) {
      return res.status(400).json({ message: 'Mã không áp dụng cho user này' });
    }
    if (coupon.type === 'product' && (!productId || !coupon.products.includes(productId))) {
      return res.status(400).json({ message: 'Mã không áp dụng cho sản phẩm này' });
    }

    // Tính toán giảm giá nếu có orderValue
    let discountInfo = null;
    if (orderValue) {
      discountInfo = calculateDiscount(coupon, orderValue);
      if (!discountInfo.isValid) {
        return res.status(400).json({ message: discountInfo.message });
      }
    }

    res.json({
      coupon,
      discountInfo
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi kiểm tra coupon' });
  }
};

// API để áp dụng coupon và tính toán giảm giá
exports.applyCoupon = async (req, res) => {
  try {
    const { code, userId, productId, orderValue } = req.body;
    
    if (!orderValue || orderValue <= 0) {
      return res.status(400).json({ message: 'Giá trị đơn hàng không hợp lệ' });
    }

    const now = new Date();
    const coupon = await Coupon.findOne({ code, isActive: true, startDate: { $lte: now }, endDate: { $gte: now } });
    
    if (!coupon) return res.status(404).json({ message: 'Mã không hợp lệ hoặc hết hạn' });
    if (coupon.quantity <= 0) return res.status(400).json({ message: 'Mã đã hết lượt sử dụng' });
    if (coupon.type === 'user' && (!userId || !coupon.users.includes(userId))) {
      return res.status(400).json({ message: 'Mã không áp dụng cho user này' });
    }
    if (coupon.type === 'product' && (!productId || !coupon.products.includes(productId))) {
      return res.status(400).json({ message: 'Mã không áp dụng cho sản phẩm này' });
    }

    const discountInfo = calculateDiscount(coupon, orderValue);
    if (!discountInfo.isValid) {
      return res.status(400).json({ message: discountInfo.message });
    }

    res.json({
      success: true,
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        value: coupon.value
      },
      orderValue,
      discountAmount: discountInfo.discountAmount,
      finalAmount: discountInfo.finalAmount,
      savings: discountInfo.discountAmount
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi áp dụng coupon' });
  }
};

exports.getMyCoupons = async (req, res) => {
  try {
    const userId = req.user._id;
    const coupons = await Coupon.find({ users: userId });
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi lấy coupon user' });
  }
}; 