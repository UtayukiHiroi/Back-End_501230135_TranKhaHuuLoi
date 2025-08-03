const Category = require('../models/Category');

exports.getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().populate('parent', 'name icon');
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.getCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    res.json(category);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, description, icon, parent } = req.body;
    const category = new Category({ name, description, icon, parent: parent || null });
    await category.save();
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { name, description, icon, parent } = req.body;
    const updated = await Category.findByIdAndUpdate(
      req.params.id,
      { name, description, icon, parent: parent || null },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    res.json({ message: 'Xóa danh mục thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
}; 