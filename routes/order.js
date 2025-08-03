const express = require('express');
const router = express.Router();
const { createOrder, getAllOrders, getUserOrders, updateOrderStatus, deleteOrder } = require('../controllers/orderController');
const { auth, isAdmin } = require('../middleware/auth');

router.post('/', auth, createOrder);
router.get('/', auth, isAdmin, getAllOrders);
router.get('/my', auth, getUserOrders);
router.get('/user', auth, getUserOrders);
router.put('/:id', auth, isAdmin, updateOrderStatus);
router.delete('/:id', auth, isAdmin, deleteOrder);

module.exports = router; 