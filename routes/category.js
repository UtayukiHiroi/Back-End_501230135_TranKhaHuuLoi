const express = require('express');
const router = express.Router();
const { getAllCategories, getCategory, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { auth, isAdmin } = require('../middleware/auth');

router.get('/', getAllCategories);
router.get('/:id', getCategory);
router.post('/', auth, isAdmin, createCategory);
router.put('/:id', auth, isAdmin, updateCategory);
router.delete('/:id', auth, isAdmin, deleteCategory);

module.exports = router; 