const express = require('express');
const {
  getTeamMembers,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} = require('../controllers/contentController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getTeamMembers);
router.post('/', requireAuth, requireAdmin, upload.single('image'), createTeamMember);
router.put('/:id', requireAuth, requireAdmin, upload.single('image'), updateTeamMember);
router.delete('/:id', requireAuth, requireAdmin, deleteTeamMember);

module.exports = router;
