const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Order = require('../models/Order');
const Reservation = require('../models/Reservation');
const { getJwtSecret } = require('../middleware/authMiddleware');
const { sanitizeString, isValidEmail } = require('../middleware/validateMiddleware');

const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  address: user.address,
  role: user.role,
  createdAt: user.createdAt,
});

const register = async (req, res, next) => {
  try {
    const name = sanitizeString(req.body.name);
    const email = sanitizeString(req.body.email).toLowerCase();
    const phone = sanitizeString(req.body.phone);
    const address = sanitizeString(req.body.address);
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!name || name.length < 2) {
      return res.status(400).json({ message: 'Please provide your full name (at least 2 characters).' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name,
      email,
      phone,
      address,
      password,
      role: 'customer',
    });

    const token = signToken(user);
    return res.status(201).json({
      message: 'Welcome to La Fiora. Your account has been created.',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const email = sanitizeString(req.body.email).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ message: 'Please enter both email and password.' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    return res.json({
      message: 'Signed in successfully.',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const adminLogin = async (req, res, next) => {
  try {
    const email = sanitizeString(req.body.email).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ message: 'Please enter administrator email and password.' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid administrator credentials.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid administrator credentials.' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Administrator privileges are required for this portal.' });
    }

    const token = signToken(user);
    return res.json({
      message: 'Administrator session authenticated.',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const [orderCount, reservationCount] = await Promise.all([
      Order.countDocuments({
        $or: [{ user: req.user._id }, { user: null, customerEmail: req.user.email }],
      }),
      Reservation.countDocuments({
        $or: [{ user: req.user._id }, { user: null, email: req.user.email }],
      }),
    ]);

    return res.json({
      user: formatUser(req.user),
      stats: { orderCount, reservationCount },
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User account not found.' });
    }

    const name = sanitizeString(req.body.name);
    const phone = sanitizeString(req.body.phone);
    const address = sanitizeString(req.body.address);

    if (name) {
      if (name.length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters.' });
      }
      user.name = name;
    }
    if (req.body.phone !== undefined) user.phone = phone;
    if (req.body.address !== undefined) user.address = address;

    if (req.body.newPassword) {
      const currentPassword = typeof req.body.currentPassword === 'string' ? req.body.currentPassword : '';
      const newPassword = typeof req.body.newPassword === 'string' ? req.body.newPassword : '';
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required to set a new password.' });
      }
      const matches = await user.comparePassword(currentPassword);
      if (!matches) {
        return res.status(400).json({ message: 'Current password is incorrect.' });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters.' });
      }
      user.password = newPassword;
    }

    await user.save();

    return res.json({
      message: 'Profile updated successfully.',
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  adminLogin,
  getProfile,
  updateProfile,
};
