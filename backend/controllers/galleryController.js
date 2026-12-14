const GalleryImage = require('../models/GalleryImage');
const { sanitizeString } = require('../middleware/validateMiddleware');

const getGalleryImages = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    if (req.query.instagram === 'true') {
      filter.isInstagramFeatured = true;
    }

    const images = await GalleryImage.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    return res.json(images);
  } catch (error) {
    next(error);
  }
};

const addGalleryImage = async (req, res, next) => {
  try {
    const title = sanitizeString(req.body.title);
    const caption = sanitizeString(req.body.caption);
    const category = sanitizeString(req.body.category);
    const isInstagramFeatured =
      req.body.isInstagramFeatured === true || req.body.isInstagramFeatured === 'true';

    let imageUrl = sanitizeString(req.body.imageUrl);
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    if (!title) {
      return res.status(400).json({ message: 'Image title is required.' });
    }
    if (!GalleryImage.CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Please choose a valid gallery category.' });
    }
    if (!imageUrl) {
      return res.status(400).json({ message: 'Please provide an image URL or upload an image file.' });
    }

    const image = await GalleryImage.create({
      title,
      caption,
      category,
      imageUrl,
      isInstagramFeatured,
      displayOrder: Number(req.body.displayOrder) || 0,
    });

    return res.status(201).json({
      message: 'Gallery image added successfully.',
      image,
    });
  } catch (error) {
    next(error);
  }
};

const deleteGalleryImage = async (req, res, next) => {
  try {
    const image = await GalleryImage.findByIdAndDelete(req.params.id);
    if (!image) {
      return res.status(404).json({ message: 'Gallery image not found.' });
    }
    return res.json({ message: 'Gallery image deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getGalleryImages,
  addGalleryImage,
  deleteGalleryImage,
};
