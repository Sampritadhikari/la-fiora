const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [600, 'Description cannot exceed 600 characters'],
    },
    tastingNotes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [200, 'Tasting notes cannot exceed 200 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price in INR is required'],
      min: [1, 'Price must be at least ₹1'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    image: {
      type: String,
      required: [true, 'Product image is required'],
      trim: true,
    },
    dietaryType: {
      type: String,
      enum: ['Veg', 'Non-Veg'],
      default: 'Veg',
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    preparationTime: {
      type: String,
      trim: true,
      default: '10–15 mins',
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', tastingNotes: 'text' });

module.exports = mongoose.model('Product', productSchema);
