const Comment = require('../models/Comment');

// Lấy comments đã được duyệt cho user xem
exports.getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ 
      product: req.params.id, 
      isApproved: true 
    }).populate('user', 'name').sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// Thêm comment mới (mặc định được duyệt)
exports.addComment = async (req, res) => {
  try {
    const comment = new Comment({
      product: req.params.id,
      user: req.user.id,
      content: req.body.content,
      rating: req.body.rating || 5
    });
    await comment.save();
    await comment.populate('user', 'name');
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// Xóa comment (chỉ chủ sở hữu hoặc admin)
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Không tìm thấy bình luận' });
    
    // Chỉ chủ sở hữu hoặc admin mới được xóa
    if (comment.user.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Không có quyền xóa' });
    }
    
    await comment.deleteOne();
    res.json({ message: 'Đã xóa bình luận' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// API cho admin - Lấy tất cả comments
exports.getAllComments = async (req, res) => {
  try {
    const comments = await Comment.find()
      .populate('user', 'name email')
      .populate('product', 'name')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// API cho admin - Ẩn/hiện comment
exports.toggleCommentApproval = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Không tìm thấy bình luận' });
    
    comment.isApproved = !comment.isApproved;
    await comment.save();
    
    res.json({ 
      message: comment.isApproved ? 'Đã hiện bình luận' : 'Đã ẩn bình luận',
      comment 
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// API cho admin - Xóa comment
exports.adminDeleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Không tìm thấy bình luận' });
    
    await comment.deleteOne();
    res.json({ message: 'Đã xóa bình luận' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};