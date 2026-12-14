const Review = require('../models/Review');
const { sanitizeString, isValidEmail } = require('../middleware/validateMiddleware');

const submitReview = async (req, res, next) => {
  try {
    const customerName = sanitizeString(req.body.customerName || req.user?.name);
    const customerEmail = sanitizeString(req.body.customerEmail || req.user?.email).toLowerCase();
    const rating = Number(req.body.rating);
    const title = sanitizeString(req.body.title);
    const comment = sanitizeString(req.body.comment);
    const visitType = sanitizeString(req.body.visitType) || 'Dine-In';

    if (!customerName || customerName.length < 2) {
      return res.status(400).json({ message: 'Please provide your name.' });
    }
    if (customerEmail && !isValidEmail(customerEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (Number.isNaN(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Please select a star rating between 1 and 5.' });
    }
    if (!comment || comment.length < 10) {
      return res.status(400).json({ message: 'Please share at least 10 characters about your visit.' });
    }

    const review = await Review.create({
      user: req.user ? req.user._id : null,
      customerName,
      customerEmail,
      rating: Math.round(rating),
      title,
      comment,
      visitType: ['Dine-In', 'Coffee Tasting', 'Dessert & Tea', 'Takeaway'].includes(visitType)
        ? visitType
        : 'Dine-In',
      isApproved: false,
      isFeatured: false,
    });

    return res.status(201).json({
      message: 'Thank you for your review! It has been submitted for salon approval.',
      review,
    });
  } catch (error) {
    next(error);
  }
};

const getApprovedReviews = async (req, res, next) => {
  try {
    const baseFilter = { isApproved: true };
    if (req.query.featured === 'true') {
      baseFilter.isFeatured = true;
    }

    const allApproved = await Review.find(baseFilter).sort({ createdAt: -1 }).lean();

    const total = allApproved.length;
    const averageRating = total
      ? Number((allApproved.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1))
      : 5.0;

    const distribution = [5, 4, 3, 2, 1].map((stars) => {
      const count = allApproved.filter((r) => r.rating === stars).length;
      return {
        stars,
        count,
        percentage: total ? Math.round((count / total) * 100) : 0,
      };
    });

    let filtered = [...allApproved];
    if (req.query.visitType && req.query.visitType !== 'All') {
      filtered = filtered.filter((r) => r.visitType === req.query.visitType);
    }
    if (req.query.sort === 'highest') {
      filtered.sort((a, b) => b.rating - a.rating || new Date(b.createdAt) - new Date(a.createdAt));
    } else if (req.query.sort === 'lowest') {
      filtered.sort((a, b) => a.rating - b.rating || new Date(b.createdAt) - new Date(a.createdAt));
    }

    return res.json({
      reviews: filtered,
      summary: {
        total,
        averageRating,
        distribution,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMyReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({
      $or: [{ user: req.user._id }, { customerEmail: req.user.email }],
    })
      .sort({ createdAt: -1 })
      .lean();
    return res.json(reviews);
  } catch (error) {
    next(error);
  }
};

const getAllReviewsAdmin = async (_req, res, next) => {
  try {
    const reviews = await Review.find().sort({ isApproved: 1, createdAt: -1 }).lean();
    return res.json(reviews);
  } catch (error) {
    next(error);
  }
};

const approveReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    if (req.body.isApproved !== undefined) {
      review.isApproved = Boolean(req.body.isApproved);
    } else {
      review.isApproved = true;
    }

    if (req.body.isFeatured !== undefined) {
      review.isFeatured = Boolean(req.body.isFeatured);
    }

    await review.save();
    return res.json({
      message: review.isApproved ? 'Review approved and published.' : 'Review hidden from public view.',
      review,
    });
  } catch (error) {
    next(error);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }
    return res.json({ message: 'Review deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitReview,
  getApprovedReviews,
  getMyReviews,
  getAllReviewsAdmin,
  approveReview,
  deleteReview,
};
