const Reservation = require('../models/Reservation');
const SiteSettings = require('../models/SiteSettings');
const { sanitizeString, isValidEmail, isValidPhone } = require('../middleware/validateMiddleware');

const ALLOWED_STATUSES = ['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'];

const generateBookingCode = () => {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `LF-RES-${random}`;
};

const createReservation = async (req, res, next) => {
  try {
    const fullName = sanitizeString(req.body.fullName || req.user?.name);
    const email = sanitizeString(req.body.email || req.user?.email).toLowerCase();
    const phone = sanitizeString(req.body.phone || req.user?.phone);
    const date = sanitizeString(req.body.date);
    const time = sanitizeString(req.body.time);
    const guests = Number(req.body.guests);
    const seatingPreference = sanitizeString(req.body.seatingPreference) || 'No Preference';
    const specialRequests = sanitizeString(req.body.specialRequests);

    if (!fullName || fullName.length < 2) {
      return res.status(400).json({ message: 'Please provide your full name.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ message: 'Please enter a valid phone number.' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'Please select a valid reservation date.' });
    }

    const todayStr = new Date().toISOString().split('T')[0];
    if (date < todayStr) {
      return res.status(400).json({ message: 'Reservation date cannot be in the past.' });
    }

    if (!time) {
      return res.status(400).json({ message: 'Please select a reservation time.' });
    }
    if (Number.isNaN(guests) || guests < 1 || guests > 20) {
      return res.status(400).json({ message: 'Number of guests must be between 1 and 20.' });
    }

    const settings = (await SiteSettings.findOne({ key: 'default' }).lean()) || {};
    const maxBookingsPerSlot = Number(settings.maxBookingsPerSlot || 8);
    const allowedSeatings = Array.isArray(settings.seatingOptions) && settings.seatingOptions.length
      ? settings.seatingOptions
      : ['Indoor Salon', 'Garden Courtyard', 'Espresso Bar', 'No Preference'];

    const activeCountForSlot = await Reservation.countDocuments({
      date,
      time,
      status: { $in: ['Pending', 'Confirmed'] },
    });

    if (activeCountForSlot >= maxBookingsPerSlot) {
      return res.status(409).json({
        message: `All tables for the ${time} seating on ${date} are currently booked. Please choose another time.`,
      });
    }

    // Duplicate booking prevention for active bookings matching same date + time + email or phone
    const duplicate = await Reservation.findOne({
      date,
      time,
      status: { $in: ['Pending', 'Confirmed'] },
      $or: [{ email }, { phone }],
    }).lean();

    if (duplicate) {
      return res.status(409).json({
        message: `You already have an active reservation (${duplicate.bookingCode}) on ${date} at ${time}.`,
        existingBooking: duplicate,
      });
    }

    let bookingCode = generateBookingCode();
    while (await Reservation.exists({ bookingCode })) {
      bookingCode = generateBookingCode();
    }

    const reservation = await Reservation.create({
      bookingCode,
      user: req.user ? req.user._id : null,
      fullName,
      email,
      phone,
      date,
      time,
      guests,
      seatingPreference: allowedSeatings.includes(seatingPreference)
        ? seatingPreference
        : allowedSeatings[0] || 'No Preference',
      specialRequests,
      status: 'Pending',
    });

    return res.status(201).json({
      message: 'Your table reservation request has been received.',
      reservation,
    });
  } catch (error) {
    next(error);
  }
};

const getMyReservations = async (req, res, next) => {
  try {
    const reservations = await Reservation.find({
      $or: [{ user: req.user._id }, { user: null, email: req.user.email }],
    })
      .sort({ date: -1, createdAt: -1 })
      .lean();

    return res.json(reservations);
  } catch (error) {
    next(error);
  }
};

const cancelMyReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }

    const isOwner =
      (reservation.user && String(reservation.user) === String(req.user._id)) ||
      reservation.email === req.user.email;

    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this reservation.' });
    }

    if (!['Pending', 'Confirmed'].includes(reservation.status)) {
      return res.status(400).json({ message: `Cannot cancel a ${reservation.status.toLowerCase()} reservation.` });
    }

    reservation.status = 'Cancelled';
    await reservation.save();

    return res.json({
      message: `Reservation ${reservation.bookingCode} has been cancelled.`,
      reservation,
    });
  } catch (error) {
    next(error);
  }
};

const lookupReservationStatus = async (req, res, next) => {
  try {
    const code = sanitizeString(req.query.code).toUpperCase();
    const email = sanitizeString(req.query.email).toLowerCase();

    if (!code || !isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide both your booking reference code and email.' });
    }

    const reservation = await Reservation.findOne({ bookingCode: code, email }).lean();
    if (!reservation) {
      return res.status(404).json({ message: 'No matching reservation was found.' });
    }

    return res.json(reservation);
  } catch (error) {
    next(error);
  }
};

const getAllReservations = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && ALLOWED_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.date && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)) {
      filter.date = req.query.date;
    }
    if (req.query.search && sanitizeString(req.query.search)) {
      const regex = new RegExp(sanitizeString(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ bookingCode: regex }, { fullName: regex }, { email: regex }, { phone: regex }];
    }

    const reservations = await Reservation.find(filter)
      .sort({ date: -1, time: 1, createdAt: -1 })
      .lean();

    return res.json(reservations);
  } catch (error) {
    next(error);
  }
};

const updateReservationStatus = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }

    if (status) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid reservation status.' });
      }
      reservation.status = status;
    }

    if (adminNotes !== undefined) {
      reservation.adminNotes = sanitizeString(adminNotes);
    }

    await reservation.save();
    return res.json({
      message: `Reservation ${reservation.bookingCode} updated to ${reservation.status}.`,
      reservation,
    });
  } catch (error) {
    next(error);
  }
};

const getSlotAvailability = async (req, res, next) => {
  try {
    const date = sanitizeString(req.query.date) || new Date().toISOString().split('T')[0];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'Date must be in YYYY-MM-DD format.' });
    }

    const settings = (await SiteSettings.findOne({ key: 'default' }).lean()) || {};
    const timeSlots =
      Array.isArray(settings.reservationSlots) && settings.reservationSlots.length
        ? settings.reservationSlots
        : ['08:30', '09:30', '11:00', '12:30', '14:00', '16:00', '17:30', '19:00', '20:00', '21:00', '22:00'];
    const seatingOptions =
      Array.isArray(settings.seatingOptions) && settings.seatingOptions.length
        ? settings.seatingOptions
        : ['No Preference', 'Indoor Salon', 'Garden Courtyard', 'Espresso Bar'];
    const maxBookingsPerSlot = Number(settings.maxBookingsPerSlot || 8);

    const activeAgg = await Reservation.aggregate([
      { $match: { date, status: { $in: ['Pending', 'Confirmed'] } } },
      { $group: { _id: '$time', count: { $sum: 1 } } },
    ]);

    const countMap = new Map(activeAgg.map((entry) => [entry._id, entry.count]));
    const slots = timeSlots.map((time) => {
      const bookedCount = countMap.get(time) || 0;
      const remaining = Math.max(0, maxBookingsPerSlot - bookedCount);
      return {
        time,
        bookedCount,
        remaining,
        isFull: remaining === 0,
      };
    });

    return res.json({
      date,
      maxBookingsPerSlot,
      seatingOptions,
      slots,
    });
  } catch (error) {
    next(error);
  }
};

const guestCancelReservation = async (req, res, next) => {
  try {
    const code = sanitizeString(req.body.bookingCode).toUpperCase();
    const email = sanitizeString(req.body.email).toLowerCase();

    if (!code || !isValidEmail(email)) {
      return res.status(400).json({ message: 'Booking reference code and email are required.' });
    }

    const reservation = await Reservation.findOne({ bookingCode: code, email });
    if (!reservation) {
      return res.status(404).json({ message: 'No matching reservation was found.' });
    }

    if (!['Pending', 'Confirmed'].includes(reservation.status)) {
      return res.status(400).json({
        message: `Cannot cancel a ${reservation.status.toLowerCase()} reservation.`,
      });
    }

    reservation.status = 'Cancelled';
    await reservation.save();

    return res.json({
      message: `Reservation ${reservation.bookingCode} has been cancelled.`,
      reservation,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReservation,
  getMyReservations,
  cancelMyReservation,
  lookupReservationStatus,
  getSlotAvailability,
  guestCancelReservation,
  getAllReservations,
  updateReservationStatus,
};
