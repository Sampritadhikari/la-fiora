const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Team member name is required'],
      trim: true,
      maxlength: 80,
    },
    role: {
      type: String,
      required: [true, 'Team role is required'],
      trim: true,
      maxlength: 100,
    },
    bio: {
      type: String,
      required: [true, 'Short biography is required'],
      trim: true,
      maxlength: 500,
    },
    image: {
      type: String,
      required: [true, 'Photo URL is required'],
      trim: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TeamMember', teamMemberSchema);
