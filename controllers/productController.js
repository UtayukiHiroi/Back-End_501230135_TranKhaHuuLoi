const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User'); // Thêm dòng này ở đầu file

// Hàm lấy tất cả _id category con (đệ quy)
async function getAllChildCategoryIds(categoryId) {
  const categories = await Category.find();
  const map = {};
  categories.forEach(cat => { map[cat._id] = cat; });
  const result = [categoryId];
  function findChildren(id) {
    categories.forEach(cat => {
      if (cat.parent && String(cat.parent) === String(id)) {
        result.push(String(cat._id));
        findChildren(cat._id);
      }
    });
  }
  findChildren(categoryId);
  return result;
}

exports.getAllProducts = async (req, res) => {
  try {
    let filter = {};
    if (req.query.category && req.query.category !== 'all') {
      const allCatIds = await getAllChildCategoryIds(req.query.category);
      filter.category = { $in: allCatIds };
    }
    // Có thể mở rộng thêm các filter khác ở đây (giá, hãng, ...)
    const products = await Product.find(filter).populate('coupons').populate('category');
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('coupons');
    if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const {
      name, description, price, priceOriginal, priceSale, promotion, quantity, isAvailable, specs, rating, numReviews, coupons
    } = req.body;
    let image = req.body.image;
    let images = req.body.images || [];
    // Xử lý upload nhiều ảnh
    if (req.files && req.files['image'] && req.files['image'][0]) {
      image = '/uploads/' + req.files['image'][0].filename;
    }
    if (req.files && req.files['images']) {
      images = req.files['images'].map(f => '/uploads/' + f.filename);
    }
    // Xử lý specs nếu là string
    let specsObj = specs;
    if (typeof specs === 'string') {
      try { specsObj = JSON.parse(specs); } catch { specsObj = {}; }
    }
    let couponsArr = coupons;
    if (typeof coupons === 'string') {
      try { couponsArr = JSON.parse(coupons); } catch { couponsArr = []; }
    }
    const product = new Product({
      name, description, price, priceOriginal, priceSale, promotion, quantity, isAvailable, specs: specsObj,
      image, images, rating, numReviews, coupons: couponsArr
    });
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const {
      name, description, price, priceOriginal, priceSale, promotion, quantity, isAvailable, specs, rating, numReviews, coupons
    } = req.body;
    let image = req.body.image;
    let images = req.body.images || [];
    // Xử lý upload nhiều ảnh
    if (req.files && req.files['image'] && req.files['image'][0]) {
      image = '/uploads/' + req.files['image'][0].filename;
    }
    if (req.files && req.files['images']) {
      images = req.files['images'].map(f => '/uploads/' + f.filename);
    }
    // Xử lý specs nếu là string
    let specsObj = specs;
    if (typeof specs === 'string') {
      try { specsObj = JSON.parse(specs); } catch { specsObj = {}; }
    }
    let couponsArr = coupons;
    if (typeof coupons === 'string') {
      try { couponsArr = JSON.parse(coupons); } catch { couponsArr = []; }
    }
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { name, description, price, priceOriginal, priceSale, promotion, quantity, isAvailable, specs: specsObj, image, images, rating, numReviews, coupons: couponsArr },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    res.json({ message: 'Xóa sản phẩm thành công' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// Thêm đánh giá sản phẩm
exports.addReview = async (req, res) => {
  console.log('addReview called', req.body, req.user);
  try {
    const { rating, comment } = req.body;
    // Lấy user từ DB để có đủ _id và name
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: 'Không tìm thấy user' });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    if (product.reviews.some(r => r.user.toString() === user._id.toString())) {
      return res.status(400).json({ message: 'Bạn đã đánh giá sản phẩm này!' });
    }
    const review = {
      user: user._id,
      name: user.name,
      rating: Number(rating),
      comment: typeof comment === 'string' ? comment : '',
      isApproved: false
    };
    product.reviews.push(review);
    product.numReviews = product.reviews.length;
    product.rating = product.reviews.filter(r => r.isApproved).reduce((acc, r) => acc + r.rating, 0) / (product.reviews.filter(r => r.isApproved).length || 1);
    await product.save();
    res.status(201).json({ message: 'Đã gửi đánh giá, chờ duyệt!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Lấy danh sách review (user: chỉ review đã duyệt, admin: tất cả)
exports.getReviews = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('reviews.user', 'name');
    if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    let reviews = product.reviews;
    if (!req.user || req.user.role !== 'admin') {
      reviews = reviews.filter(r => r.isApproved);
    }
    res.json(reviews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Admin duyệt review
exports.approveReview = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    const review = product.reviews.id(req.params.reviewId);
    if (!review) return res.status(404).json({ message: 'Không tìm thấy đánh giá' });
    review.isApproved = true;
    // Cập nhật lại rating trung bình
    product.rating = product.reviews.filter(r => r.isApproved).reduce((acc, r) => acc + r.rating, 0) / (product.reviews.filter(r => r.isApproved).length || 1);
    await product.save();
    res.json({ message: 'Đã duyệt đánh giá!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Admin xóa review
exports.deleteReview = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    const review = product.reviews.id(req.params.reviewId);
    if (!review) return res.status(404).json({ message: 'Không tìm thấy đánh giá' });
    review.remove();
    product.numReviews = product.reviews.length;
    product.rating = product.reviews.filter(r => r.isApproved).reduce((acc, r) => acc + r.rating, 0) / (product.reviews.filter(r => r.isApproved).length || 1);
    await product.save();
    res.json({ message: 'Đã xóa đánh giá!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}; 

// Lấy sản phẩm nổi bật
exports.getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({ isFeatured: true, isAvailable: true }).populate('coupons').populate('category');
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
// Lấy sản phẩm bán chạy
exports.getBestSellerProducts = async (req, res) => {
  try {
    const products = await Product.find({ isBestSeller: true, isAvailable: true }).populate('coupons').populate('category');
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
// Cập nhật nhanh isFeatured/isBestSeller
exports.toggleProductFlag = async (req, res) => {
  try {
    const { isFeatured, isBestSeller } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { ...(isFeatured !== undefined && { isFeatured }), ...(isBestSeller !== undefined && { isBestSeller }) },
      { new: true }
    );
    if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}; 