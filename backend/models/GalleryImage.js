const mongoose = require('mongoose');

const GALLERY_CATEGORIES = [
  'Cafe Interior',
  'Coffee Collection',
  'Food',
  'Desserts',
  'Special Moments',
];

const galleryImageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Image title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    caption: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Caption cannot exceed 300 characters'],
    },
    category: {
      type: String,
      required: [true, 'Gallery category is required'],
      enum: GALLERY_CATEGORIES,
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    isInstagramFeatured: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

galleryImageSchema.statics.CATEGORIES = GALLERY_CATEGORIES;

module.exports = mongoose.model('GalleryImage', galleryImageSchema);
