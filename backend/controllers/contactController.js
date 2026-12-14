const ContactMessage = require('../models/ContactMessage');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const { sanitizeString, isValidEmail } = require('../middleware/validateMiddleware');

const submitContactMessage = async (req, res, next) => {
  try {
    const name = sanitizeString(req.body.name);
    const email = sanitizeString(req.body.email).toLowerCase();
    const phone = sanitizeString(req.body.phone);
    const subject = sanitizeString(req.body.subject);
    const message = sanitizeString(req.body.message);

    if (!name || name.length < 2) {
      return res.status(400).json({ message: 'Please enter your full name.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!subject || subject.length < 3) {
      return res.status(400).json({ message: 'Please enter a subject for your inquiry.' });
    }
    if (!message || message.length < 10) {
      return res.status(400).json({ message: 'Please write a message of at least 10 characters.' });
    }

    const contactMessage = await ContactMessage.create({
      name,
      email,
      phone,
      subject,
      message,
    });

    return res.status(201).json({
      message: 'Thank you for writing to La Fiora. Our concierge team will respond shortly.',
      contactMessage,
    });
  } catch (error) {
    next(error);
  }
};

const getContactMessages = async (_req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();
    return res.json(messages);
  } catch (error) {
    next(error);
  }
};

const updateContactMessageStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['New', 'Read', 'Resolved'].includes(status)) {
      return res.status(400).json({ message: 'Invalid message status.' });
    }

    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!msg) {
      return res.status(404).json({ message: 'Contact message not found.' });
    }

    return res.json({ message: 'Message status updated.', contactMessage: msg });
  } catch (error) {
    next(error);
  }
};

const deleteContactMessage = async (req, res, next) => {
  try {
    const msg = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!msg) {
      return res.status(404).json({ message: 'Contact message not found.' });
    }
    return res.json({ message: 'Message deleted.' });
  } catch (error) {
    next(error);
  }
};

const subscribeNewsletter = async (req, res, next) => {
  try {
    const email = sanitizeString(req.body.email).toLowerCase();
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const existing = await NewsletterSubscriber.findOne({ email });
    if (existing) {
      return res.json({
        message: 'You are already subscribed to La Fiora seasonal dispatches.',
      });
    }

    await NewsletterSubscriber.create({ email });
    return res.status(201).json({
      message: 'Welcome to La Fiora. You will receive our seasonal tasting notes and invitations.',
    });
  } catch (error) {
    next(error);
  }
};

const getNewsletterSubscribers = async (_req, res, next) => {
  try {
    const subscribers = await NewsletterSubscriber.find().sort({ createdAt: -1 }).lean();
    return res.json(subscribers);
  } catch (error) {
    next(error);
  }
};

const deleteNewsletterSubscriber = async (req, res, next) => {
  try {
    const removed = await NewsletterSubscriber.findByIdAndDelete(req.params.id);
    if (!removed) {
      return res.status(404).json({ message: 'Subscriber not found.' });
    }
    return res.json({ message: 'Subscriber removed.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitContactMessage,
  getContactMessages,
  updateContactMessageStatus,
  deleteContactMessage,
  subscribeNewsletter,
  getNewsletterSubscribers,
  deleteNewsletterSubscriber,
};
