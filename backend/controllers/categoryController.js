const Category = require('../models/Category');
const Product = require('../models/Product');
const { slugify, sanitizeString } = require('../middleware/validateMiddleware');

const getCategories = async (req, res, next) => {
  try {
    const filter = req.query.activeOnly === 'true' ? { isActive: true } : {};
    const [categories, productCounts] = await Promise.all([
      Category.find(filter).sort({ displayOrder: 1, name: 1 }).lean(),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(productCounts.map((item) => [String(item._id), item.count]));
    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) || 0,
    }));

    return res.json(enriched);
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const name = sanitizeString(req.body.name);
    if (!name) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const slug = slugify(name);
    const existing = await Category.findOne({ $or: [{ name }, { slug }] });
    if (existing) {
      return res.status(409).json({ message: 'A category with this name already exists.' });
    }

    const category = await Category.create({
      name,
      slug,
      description: sanitizeString(req.body.description),
      image: sanitizeString(req.body.image),
      displayOrder: Number(req.body.displayOrder) || 0,
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
    });

    return res.status(201).json({
      message: 'Category created successfully.',
      category,
    });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    if (req.body.name !== undefined) {
      const name = sanitizeString(req.body.name);
      if (!name) {
        return res.status(400).json({ message: 'Category name cannot be empty.' });
      }
      category.name = name;
      category.slug = slugify(name);
    }
    if (req.body.description !== undefined) {
      category.description = sanitizeString(req.body.description);
    }
    if (req.body.image !== undefined) {
      category.image = sanitizeString(req.body.image);
    }
    if (req.body.displayOrder !== undefined) {
      category.displayOrder = Number(req.body.displayOrder) || 0;
    }
    if (req.body.isActive !== undefined) {
      category.isActive = Boolean(req.body.isActive);
    }

    await category.save();
    return res.json({
      message: 'Category updated successfully.',
      category,
    });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    const attachedProducts = await Product.countDocuments({ category: category._id });
    if (attachedProducts > 0) {
      return res.status(400).json({
        message: `Cannot delete "${category.name}" while ${attachedProducts} menu item(s) belong to it. Reassign or remove them first.`,
      });
    }

    await category.deleteOne();
    return res.json({ message: 'Category deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
