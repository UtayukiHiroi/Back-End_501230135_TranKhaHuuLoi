const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  icon: { type: String }, // tên icon, ví dụ: 'laptop', 'gaming', 'office', ...
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null }, // danh mục cha
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Category', categorySchema); 