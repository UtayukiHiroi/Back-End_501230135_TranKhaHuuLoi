const express = require('express');
const router = express.Router();
const { getComments, addComment, deleteComment, getAllComments, toggleCommentApproval, adminDeleteComment } = require('../controllers/commentController');
const { auth, isAdmin } = require('../middleware/auth');

// Routes cho user
router.get('/product/:id', getComments); // Lấy comments của sản phẩm
router.post('/product/:id', auth, addComment); // Thêm comment mới
router.delete('/:commentId', auth, deleteComment); // Xóa comment của chính mình

// Routes cho admin
router.get('/admin/all', auth, isAdmin, getAllComments); // Lấy tất cả comments
router.put('/admin/:commentId/toggle', auth, isAdmin, toggleCommentApproval); // Ẩn/hiện comment
router.delete('/admin/:commentId', auth, isAdmin, adminDeleteComment); // Xóa comment (admin)

module.exports = router;
