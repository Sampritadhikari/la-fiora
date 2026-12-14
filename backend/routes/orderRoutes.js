const express = require('express');
const {
  createOrder,
  syncCart,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { requireAuth, optionalAuth, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', optionalAuth, createOrder);
router.post('/sync-cart', syncCart);
router.get('/my-orders', requireAuth, getMyOrders);
router.get('/', requireAuth, requireAdmin, getAllOrders);
router.put('/:id/status', requireAuth, requireAdmin, updateOrderStatus);

module.exports = router;
