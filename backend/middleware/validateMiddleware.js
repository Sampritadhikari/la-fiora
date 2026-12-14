const slugify = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const sanitizeString = (value) => (typeof value === 'string' ? value.trim() : '');

const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(sanitizeString(email));

const isValidPhone = (phone) => /^[+\d\s()-]{7,20}$/.test(sanitizeString(phone));

const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeObject);

  const cleaned = {};
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith('$') || key.includes('.')) continue;
    cleaned[key] = sanitizeObject(val);
  }
  return cleaned;
};

const sanitizeBodyMiddleware = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  next();
};

module.exports = {
  slugify,
  sanitizeString,
  isValidEmail,
  isValidPhone,
  sanitizeBodyMiddleware,
};
