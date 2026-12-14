const SiteSettings = require('../models/SiteSettings');
const { sanitizeString } = require('../middleware/validateMiddleware');

const getSettings = async (_req, res, next) => {
  try {
    let settings = await SiteSettings.findOne({ key: 'default' }).lean();
    if (!settings) {
      settings = await SiteSettings.create({ key: 'default' });
    }
    return res.json(settings);
  } catch (error) {
    next(error);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    let settings = await SiteSettings.findOne({ key: 'default' });
    if (!settings) {
      settings = new SiteSettings({ key: 'default' });
    }

    const textFields = [
      'cafeName',
      'tagline',
      'logoUrl',
      'phone',
      'whatsappNumber',
      'email',
      'addressLine1',
      'addressLine2',
      'weekdayHours',
      'weekendHours',
      'mapEmbedUrl',
      'instagramUrl',
      'facebookUrl',
      'twitterUrl',
      'pinterestUrl',
      'instagramHandle',
      'footerDescription',
    ];

    for (const field of textFields) {
      if (req.body[field] !== undefined) {
        settings[field] = sanitizeString(req.body[field]);
      }
    }

    if (req.body.reservationSlots !== undefined) {
      const raw = Array.isArray(req.body.reservationSlots)
        ? req.body.reservationSlots
        : String(req.body.reservationSlots).split(',');
      const cleaned = raw.map((s) => sanitizeString(s)).filter(Boolean);
      if (cleaned.length > 0) settings.reservationSlots = cleaned;
    }

    if (req.body.seatingOptions !== undefined) {
      const raw = Array.isArray(req.body.seatingOptions)
        ? req.body.seatingOptions
        : String(req.body.seatingOptions).split(',');
      const cleaned = raw.map((s) => sanitizeString(s)).filter(Boolean);
      if (cleaned.length > 0) settings.seatingOptions = cleaned;
    }

    if (req.body.maxBookingsPerSlot !== undefined) {
      const maxSlots = Number(req.body.maxBookingsPerSlot);
      if (!Number.isNaN(maxSlots) && maxSlots >= 1 && maxSlots <= 100) {
        settings.maxBookingsPerSlot = maxSlots;
      }
    }

    if (req.file) {
      settings.logoUrl = `/uploads/${req.file.filename}`;
    }

    if (req.body.taxPercentage !== undefined) {
      const tax = Number(req.body.taxPercentage);
      if (!Number.isNaN(tax) && tax >= 0 && tax <= 30) settings.taxPercentage = tax;
    }
    if (req.body.deliveryFee !== undefined) {
      const fee = Number(req.body.deliveryFee);
      if (!Number.isNaN(fee) && fee >= 0) settings.deliveryFee = fee;
    }
    if (req.body.freeDeliveryThreshold !== undefined) {
      const threshold = Number(req.body.freeDeliveryThreshold);
      if (!Number.isNaN(threshold) && threshold >= 0) settings.freeDeliveryThreshold = threshold;
    }
    if (req.body.deliverySupported !== undefined) {
      settings.deliverySupported =
        req.body.deliverySupported === true || req.body.deliverySupported === 'true';
    }

    await settings.save();
    return res.json({
      message: 'Cafe settings updated successfully.',
      settings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSettings,
  updateSettings,
};
