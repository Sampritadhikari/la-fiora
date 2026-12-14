const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'default',
    },
    cafeName: {
      type: String,
      default: 'LA FIORA',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Where Every Moment Blooms.',
      trim: true,
    },
    logoUrl: {
      type: String,
      default: '/images/la-fiora-logo.png',
      trim: true,
    },
    phone: {
      type: String,
      default: '+91 98000 00000 (Placeholder)',
      trim: true,
    },
    whatsappNumber: {
      type: String,
      default: '919800000000',
      trim: true,
    },
    email: {
      type: String,
      default: 'concierge@lafiora-cafe.example',
      trim: true,
    },
    addressLine1: {
      type: String,
      default: '14 Rue Royale Heritage Lane (Placeholder Address)',
      trim: true,
    },
    addressLine2: {
      type: String,
      default: 'Bandra West, Mumbai 400050, India',
      trim: true,
    },
    weekdayHours: {
      type: String,
      default: 'Mon – Fri: 8:00 AM – 11:00 PM',
      trim: true,
    },
    weekendHours: {
      type: String,
      default: 'Sat – Sun: 8:30 AM – 12:00 AM',
      trim: true,
    },
    mapEmbedUrl: {
      type: String,
      default: 'https://www.openstreetmap.org/export/embed.html?bbox=72.820%2C19.050%2C72.845%2C19.070&layer=mapnik',
      trim: true,
    },
    instagramUrl: {
      type: String,
      default: 'https://instagram.com/lafiora.cafe',
      trim: true,
    },
    facebookUrl: {
      type: String,
      default: 'https://facebook.com/lafiora.cafe',
      trim: true,
    },
    twitterUrl: {
      type: String,
      default: 'https://x.com/lafioracafe',
      trim: true,
    },
    pinterestUrl: {
      type: String,
      default: 'https://pinterest.com/lafioracafe',
      trim: true,
    },
    instagramHandle: {
      type: String,
      default: '@lafiora.cafe',
      trim: true,
    },
    footerDescription: {
      type: String,
      default:
        'An intimate European coffee house celebrating botanical infusions, patisserie craft, and unhurried hospitality.',
      trim: true,
    },
    reservationSlots: {
      type: [String],
      default: [
        '08:30',
        '09:30',
        '11:00',
        '12:30',
        '14:00',
        '16:00',
        '17:30',
        '19:00',
        '20:00',
        '21:00',
        '22:00',
      ],
    },
    seatingOptions: {
      type: [String],
      default: ['No Preference', 'Indoor Salon', 'Garden Courtyard', 'Espresso Bar'],
    },
    maxBookingsPerSlot: {
      type: Number,
      default: 8,
      min: 1,
      max: 100,
    },
    taxPercentage: {
      type: Number,
      default: 5,
      min: 0,
      max: 30,
    },
    deliverySupported: {
      type: Boolean,
      default: true,
    },
    deliveryFee: {
      type: Number,
      default: 60,
      min: 0,
    },
    freeDeliveryThreshold: {
      type: Number,
      default: 1200,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
