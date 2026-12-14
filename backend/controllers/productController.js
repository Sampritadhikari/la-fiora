const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { slugify, sanitizeString } = require('../middleware/validateMiddleware');

const parseBoolean = (val, defaultVal = false) => {
  if (val === undefined || val === null || val === '') return defaultVal;
  if (typeof val === 'boolean') return val;
  return String(val).toLowerCase() === 'true';
};

const getProducts = async (req, res, next) => {
  try {
    const {
      category,
      search,
      featured,
      bestSeller,
      dietary,
      available,
      sort,
      limit,
    } = req.query;

    const filter = {};

    if (category && category !== 'all') {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: String(category).toLowerCase() });
        if (catDoc) {
          filter.category = catDoc._id;
        } else {
          return res.json([]);
        }
      }
    }

    if (featured === 'true') filter.isFeatured = true;
    if (bestSeller === 'true') filter.isBestSeller = true;
    if (available === 'true') filter.isAvailable = true;
    if (dietary && ['Veg', 'Non-Veg'].includes(dietary)) {
      filter.dietaryType = dietary;
    }

    if (search && sanitizeString(search)) {
      const regex = new RegExp(sanitizeString(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { tastingNotes: regex }];
    }

    let sortObj = { isFeatured: -1, createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'name_asc') sortObj = { name: 1 };
    else if (sort === 'newest') sortObj = { createdAt: -1 };

    let query = Product.find(filter)
      .populate('category', 'name slug displayOrder')
      .sort(sortObj);

    const parsedLimit = Number(limit);
    if (parsedLimit > 0 && parsedLimit <= 100) {
      query = query.limit(parsedLimit);
    }

    const products = await query.lean();
    return res.json(products);
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { slug: String(id).toLowerCase() };

    const product = await Product.findOne(query).populate('category', 'name slug').lean();
    if (!product) {
      return res.status(404).json({ message: 'Menu item not found.' });
    }
    return res.json(product);
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const name = sanitizeString(req.body.name);
    const description = sanitizeString(req.body.description);
    const tastingNotes = sanitizeString(req.body.tastingNotes);
    const price = Number(req.body.price);
    const categoryId = req.body.category;
    const dietaryType = req.body.dietaryType === 'Non-Veg' ? 'Non-Veg' : 'Veg';

    if (!name || !description) {
      return res.status(400).json({ message: 'Product name and description are required.' });
    }
    if (Number.isNaN(price) || price <= 0) {
      return res.status(400).json({ message: 'Please enter a valid price greater than ₹0.' });
    }
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({ message: 'Please select a valid menu category.' });
    }

    const categoryDoc = await Category.findById(categoryId);
    if (!categoryDoc) {
      return res.status(404).json({ message: 'Selected category does not exist.' });
    }

    let image = sanitizeString(req.body.image);
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    }
    if (!image) {
      return res.status(400).json({ message: 'Please provide an image URL or upload an image file.' });
    }

    const baseSlug = slugify(name) || 'item';
    let slug = baseSlug;
    let counter = 1;
    while (await Product.exists({ slug })) {
      slug = `${baseSlug}-${counter}`;
      counter += 1;
    }

    const product = await Product.create({
      name,
      slug,
      description,
      tastingNotes,
      price,
      category: categoryDoc._id,
      image,
      dietaryType,
      isAvailable: parseBoolean(req.body.isAvailable, true),
      isFeatured: parseBoolean(req.body.isFeatured, false),
      isBestSeller: parseBoolean(req.body.isBestSeller, false),
      preparationTime: sanitizeString(req.body.preparationTime) || '10–15 mins',
    });

    const populated = await product.populate('category', 'name slug');
    return res.status(201).json({
      message: 'Menu item added successfully.',
      product: populated,
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Menu item not found.' });
    }

    if (req.body.name !== undefined) {
      const name = sanitizeString(req.body.name);
      if (!name) return res.status(400).json({ message: 'Product name cannot be empty.' });
      product.name = name;
    }
    if (req.body.description !== undefined) {
      product.description = sanitizeString(req.body.description);
    }
    if (req.body.tastingNotes !== undefined) {
      product.tastingNotes = sanitizeString(req.body.tastingNotes);
    }
    if (req.body.price !== undefined) {
      const price = Number(req.body.price);
      if (Number.isNaN(price) || price <= 0) {
        return res.status(400).json({ message: 'Price must be greater than ₹0.' });
      }
      product.price = price;
    }
    if (req.body.category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(req.body.category)) {
        return res.status(400).json({ message: 'Invalid category ID.' });
      }
      const categoryExists = await Category.exists({ _id: req.body.category });
      if (!categoryExists) {
        return res.status(404).json({ message: 'Category not found.' });
      }
      product.category = req.body.category;
    }
    if (req.body.dietaryType !== undefined) {
      product.dietaryType = req.body.dietaryType === 'Non-Veg' ? 'Non-Veg' : 'Veg';
    }
    if (req.file) {
      product.image = `/uploads/${req.file.filename}`;
    } else if (req.body.image !== undefined && sanitizeString(req.body.image)) {
      product.image = sanitizeString(req.body.image);
    }
    if (req.body.isAvailable !== undefined) {
      product.isAvailable = parseBoolean(req.body.isAvailable, product.isAvailable);
    }
    if (req.body.isFeatured !== undefined) {
      product.isFeatured = parseBoolean(req.body.isFeatured, product.isFeatured);
    }
    if (req.body.isBestSeller !== undefined) {
      product.isBestSeller = parseBoolean(req.body.isBestSeller, product.isBestSeller);
    }
    if (req.body.preparationTime !== undefined) {
      product.preparationTime = sanitizeString(req.body.preparationTime) || product.preparationTime;
    }

    await product.save();
    const populated = await product.populate('category', 'name slug');

    return res.json({
      message: 'Menu item updated successfully.',
      product: populated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Menu item not found.' });
    }
    return res.json({ message: 'Menu item deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
