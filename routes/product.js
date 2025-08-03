const express = require('express');
const router = express.Router();
const { getAllProducts, getProduct, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { auth, isAdmin } = require('../middleware/auth');
const commentController = require('../controllers/commentController');
const multer = require('multer');
const path = require('path');
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

router.get('/', getAllProducts);
router.get('/:id', getProduct);
router.post('/', auth, isAdmin, upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'images', maxCount: 5 }
]), createProduct);
router.put('/:id', auth, isAdmin, upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'images', maxCount: 5 }
]), updateProduct);
router.delete('/:id', auth, isAdmin, deleteProduct);
router.get('/featured/list', require('../controllers/productController').getFeaturedProducts);
router.get('/bestseller/list', require('../controllers/productController').getBestSellerProducts);
router.patch('/:id/flags', auth, isAdmin, require('../controllers/productController').toggleProductFlag);
router.get('/:id/comments', commentController.getComments);
router.post('/:id/comments', auth, commentController.addComment);
router.delete('/:id/comments/:commentId', auth, commentController.deleteComment);

// Review sản phẩm
router.post('/:id/reviews', auth, require('../controllers/productController').addReview);
router.get('/:id/reviews', require('../controllers/productController').getReviews);
router.patch('/:id/reviews/:reviewId/approve', auth, isAdmin, require('../controllers/productController').approveReview);
router.delete('/:id/reviews/:reviewId', auth, isAdmin, require('../controllers/productController').deleteReview);

module.exports = router; 