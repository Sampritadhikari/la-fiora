const express = require('express');
const {
  submitReview,
  getApprovedReviews,
  getMyReviews,
  getAllReviewsAdmin,
  approveReview,
  deleteReview,
} = require('../controllers/reviewController');
const { requireAuth, optionalAuth, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getApprovedReviews);
router.post('/', optionalAuth, submitReview);
router.get('/my-reviews', requireAuth, getMyReviews);
router.get('/all', requireAuth, requireAdmin, getAllReviewsAdmin);
router.put('/:id/approve', requireAuth, requireAdmin, approveReview);
router.delete('/:id', requireAuth, requireAdmin, deleteReview);

module.exports = router;
