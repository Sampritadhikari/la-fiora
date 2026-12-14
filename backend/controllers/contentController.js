const SiteContent = require('../models/SiteContent');
const TeamMember = require('../models/TeamMember');
const { sanitizeString } = require('../middleware/validateMiddleware');

const getContent = async (_req, res, next) => {
  try {
    let content = await SiteContent.findOne({ key: 'default' }).lean();
    if (!content) {
      content = await SiteContent.create({ key: 'default' });
    }
    return res.json(content);
  } catch (error) {
    next(error);
  }
};

const updateContent = async (req, res, next) => {
  try {
    let content = await SiteContent.findOne({ key: 'default' });
    if (!content) {
      content = new SiteContent({ key: 'default' });
    }

    const stringFields = [
      'heroHeading',
      'heroDescription',
      'heroImage',
      'introEyebrow',
      'introTitle',
      'introParagraph1',
      'introParagraph2',
      'introQuote',
      'introImage',
      'philosophyEyebrow',
      'philosophyTitle',
      'philosophyBody',
      'philosophyQuote',
      'philosophyImage1',
      'philosophyImage2',
      'newsletterHeading',
      'newsletterDescription',
      'aboutHeroTitle',
      'aboutHeroSubtitle',
      'aboutHeroImage',
      'aboutBeginningTitle',
      'aboutBeginningBody1',
      'aboutBeginningBody2',
      'aboutBeginningImage',
      'aboutPhilosophyText',
      'aboutMissionText',
      'aboutVisionText',
      'aboutCraftTitle',
      'aboutCraftText',
      'aboutCraftImage',
      'aboutIngredientsTitle',
      'aboutIngredientsText',
      'aboutIngredientsImage',
      'aboutAmbienceTitle',
      'aboutAmbienceText',
      'aboutAmbienceImage',
    ];

    for (const field of stringFields) {
      if (req.body[field] !== undefined) {
        content[field] = sanitizeString(req.body[field]);
      }
    }

    if (Array.isArray(req.body.heroStats)) {
      content.heroStats = req.body.heroStats
        .filter((s) => s && sanitizeString(s.value) && sanitizeString(s.label))
        .map((s) => ({
          value: sanitizeString(s.value),
          label: sanitizeString(s.label),
        }));
    }

    if (Array.isArray(req.body.pillars)) {
      content.pillars = req.body.pillars
        .filter((p) => p && sanitizeString(p.title) && sanitizeString(p.description))
        .map((p) => ({
          icon: sanitizeString(p.icon) || 'Coffee',
          title: sanitizeString(p.title),
          description: sanitizeString(p.description),
        }));
    }

    await content.save();
    return res.json({
      message: 'Editorial site content updated successfully.',
      content,
    });
  } catch (error) {
    next(error);
  }
};

const getTeamMembers = async (req, res, next) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const members = await TeamMember.find(filter)
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();
    return res.json(members);
  } catch (error) {
    next(error);
  }
};

const createTeamMember = async (req, res, next) => {
  try {
    const name = sanitizeString(req.body.name);
    const role = sanitizeString(req.body.role);
    const bio = sanitizeString(req.body.bio);
    let image = sanitizeString(req.body.image);
    if (req.file) image = `/uploads/${req.file.filename}`;

    if (!name || !role || !bio) {
      return res.status(400).json({ message: 'Name, role, and bio are required.' });
    }
    if (!image) {
      return res.status(400).json({ message: 'Please provide a portrait image URL or upload.' });
    }

    const member = await TeamMember.create({
      name,
      role,
      bio,
      image,
      displayOrder: Number(req.body.displayOrder) || 0,
      isActive: req.body.isActive !== undefined ? String(req.body.isActive) !== 'false' : true,
    });

    return res.status(201).json({
      message: 'Team member added successfully.',
      member,
    });
  } catch (error) {
    next(error);
  }
};

const updateTeamMember = async (req, res, next) => {
  try {
    const member = await TeamMember.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ message: 'Team member not found.' });
    }

    if (req.body.name !== undefined) member.name = sanitizeString(req.body.name) || member.name;
    if (req.body.role !== undefined) member.role = sanitizeString(req.body.role) || member.role;
    if (req.body.bio !== undefined) member.bio = sanitizeString(req.body.bio) || member.bio;
    if (req.file) {
      member.image = `/uploads/${req.file.filename}`;
    } else if (req.body.image !== undefined && sanitizeString(req.body.image)) {
      member.image = sanitizeString(req.body.image);
    }
    if (req.body.displayOrder !== undefined) {
      member.displayOrder = Number(req.body.displayOrder) || 0;
    }
    if (req.body.isActive !== undefined) {
      member.isActive = String(req.body.isActive) !== 'false';
    }

    await member.save();
    return res.json({
      message: 'Team member updated successfully.',
      member,
    });
  } catch (error) {
    next(error);
  }
};

const deleteTeamMember = async (req, res, next) => {
  try {
    const deleted = await TeamMember.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Team member not found.' });
    }
    return res.json({ message: 'Team member removed.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getContent,
  updateContent,
  getTeamMembers,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
};
