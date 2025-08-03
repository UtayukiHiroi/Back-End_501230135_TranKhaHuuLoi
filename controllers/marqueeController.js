const Marquee = require('../models/Marquee');

// Lấy tất cả marquee
exports.getAllMarquees = async (req, res) => {
  try {
    const marquees = await Marquee.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    res.json(marquees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lấy marquee theo ID
exports.getMarqueeById = async (req, res) => {
  try {
    const marquee = await Marquee.findById(req.params.id);
    if (!marquee) return res.status(404).json({ error: 'Marquee not found' });
    res.json(marquee);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Tạo mới marquee
exports.createMarquee = async (req, res) => {
  try {
    const marquee = new Marquee(req.body);
    await marquee.save();
    res.status(201).json(marquee);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Cập nhật marquee
exports.updateMarquee = async (req, res) => {
  try {
    const marquee = await Marquee.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!marquee) return res.status(404).json({ error: 'Marquee not found' });
    res.json(marquee);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Xóa marquee
exports.deleteMarquee = async (req, res) => {
  try {
    const marquee = await Marquee.findByIdAndDelete(req.params.id);
    if (!marquee) return res.status(404).json({ error: 'Marquee not found' });
    res.json({ message: 'Marquee deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}; 