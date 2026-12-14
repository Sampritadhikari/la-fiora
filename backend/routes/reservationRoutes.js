const express = require('express');
const {
  createReservation,
  getMyReservations,
  cancelMyReservation,
  lookupReservationStatus,
  getSlotAvailability,
  guestCancelReservation,
  getAllReservations,
  updateReservationStatus,
} = require('../controllers/reservationController');
const { requireAuth, optionalAuth, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', optionalAuth, createReservation);
router.get('/availability', getSlotAvailability);
router.get('/lookup', lookupReservationStatus);
router.put('/guest-cancel', guestCancelReservation);
router.get('/my-reservations', requireAuth, getMyReservations);
router.put('/:id/cancel', requireAuth, cancelMyReservation);
router.get('/', requireAuth, requireAdmin, getAllReservations);
router.put('/:id/status', requireAuth, requireAdmin, updateReservationStatus);

module.exports = router;
