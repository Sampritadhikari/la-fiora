const express = require('express');
const {
  getGalleryImages,
  addGalleryImage,
  deleteGalleryImage,
} = require('../controllers/galleryController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getGalleryImages);
router.post('/', requireAuth, requireAdmin, upload.single('image'), addGalleryImage);
router.delete('/:id', requireAuth, requireAdmin, deleteGalleryImage);

module.exports = router;
