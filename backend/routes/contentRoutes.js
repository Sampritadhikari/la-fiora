const express = require('express');
const { getContent, updateContent } = require('../controllers/contentController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getContent);
router.put('/', requireAuth, requireAdmin, updateContent);

module.exports = router;
