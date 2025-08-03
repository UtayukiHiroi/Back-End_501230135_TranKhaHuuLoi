const Banner = require('../models/Banner');

// Lấy tất cả banner
exports.getAllBanners = async (req, res) => {
  try {
    const banners = await Banner.find().sort({ order: 1, createdAt: -1 });
    res.json(banners);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lấy banner theo ID
exports.getBannerById = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) return res.status(404).json({ error: 'Banner not found' });
    res.json(banner);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Tạo mới banner
exports.createBanner = async (req, res) => {
  try {
    const { images, title, link, order, isActive } = req.body;
    if (!images || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({ error: 'Phải có ít nhất 1 ảnh banner' });
    }
    const banner = new Banner({ images, title, link, order, isActive });
    await banner.save();
    res.status(201).json(banner);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Cập nhật banner
exports.updateBanner = async (req, res) => {
  try {
    const { images, title, link, order, isActive } = req.body;
    if (!images || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({ error: 'Phải có ít nhất 1 ảnh banner' });
    }
    const banner = await Banner.findByIdAndUpdate(
      req.params.id,
      { images, title, link, order, isActive },
      { new: true }
    );
    if (!banner) return res.status(404).json({ error: 'Banner not found' });
    res.json(banner);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Xóa banner
exports.deleteBanner = async (req, res) => {
  try {
    const banner = await Banner.findByIdAndDelete(req.params.id);
    if (!banner) return res.status(404).json({ error: 'Banner not found' });
    res.json({ message: 'Banner deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}; 