const express = require('express');
const {
  getDashboardStats,
  getRevenueStats,
  getCustomersAdmin,
  getCustomerDetailsAdmin,
} = require('../controllers/adminController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/dashboard', getDashboardStats);
router.get('/revenue', getRevenueStats);
router.get('/customers', getCustomersAdmin);
router.get('/customers/:id', getCustomerDetailsAdmin);

module.exports = router;
