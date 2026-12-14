const express = require('express');
const {
  submitContactMessage,
  getContactMessages,
  updateContactMessageStatus,
  deleteContactMessage,
  subscribeNewsletter,
  getNewsletterSubscribers,
  deleteNewsletterSubscriber,
} = require('../controllers/contactController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', submitContactMessage);
router.post('/newsletter', subscribeNewsletter);
router.get('/newsletter', requireAuth, requireAdmin, getNewsletterSubscribers);
router.delete('/newsletter/:id', requireAuth, requireAdmin, deleteNewsletterSubscriber);
router.get('/', requireAuth, requireAdmin, getContactMessages);
router.put('/:id/status', requireAuth, requireAdmin, updateContactMessageStatus);
router.delete('/:id', requireAuth, requireAdmin, deleteContactMessage);

module.exports = router;
