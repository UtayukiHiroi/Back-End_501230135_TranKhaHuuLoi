const Event = require('../models/Event');

exports.createEvent = async (req, res) => {
  try {
    const data = req.body;
    if (req.file) {
      data.banner = '/uploads/' + req.file.filename;
    }
    if (data.products) data.products = JSON.parse(data.products);
    if (data.coupons) data.coupons = JSON.parse(data.coupons);
    const event = new Event(data);
    await event.save();
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi tạo event', error: err.message });
  }
};

exports.getAllEvents = async (req, res) => {
  try {
    const events = await Event.find().populate('products').populate('coupons');
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi lấy danh sách event' });
  }
};

exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('products').populate('coupons');
    if (!event) return res.status(404).json({ message: 'Không tìm thấy event' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi lấy event' });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const data = req.body;
    if (req.file) {
      data.banner = '/uploads/' + req.file.filename;
    }
    if (data.products) data.products = JSON.parse(data.products);
    if (data.coupons) data.coupons = JSON.parse(data.coupons);
    const event = await Event.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!event) return res.status(404).json({ message: 'Không tìm thấy event' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi cập nhật event' });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Không tìm thấy event' });
    res.json({ message: 'Xóa event thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi xóa event' });
  }
}; 