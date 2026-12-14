const Order = require('../models/Order');
const Product = require('../models/Product');
const SiteSettings = require('../models/SiteSettings');
const { sanitizeString, isValidEmail, isValidPhone } = require('../middleware/validateMiddleware');

const ALLOWED_STATUSES = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Completed',
  'Rejected',
  'Cancelled',
];

const generateOrderNumber = () => {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `LF-ORD-${random}`;
};

const createOrder = async (req, res, next) => {
  try {
    const customerName = sanitizeString(req.body.customerName || req.user?.name);
    const customerEmail = sanitizeString(req.body.customerEmail || req.user?.email).toLowerCase();
    const customerPhone = sanitizeString(req.body.customerPhone || req.user?.phone);
    const orderType = req.body.orderType === 'Delivery' ? 'Delivery' : 'Pickup';
    const deliveryAddress = sanitizeString(req.body.deliveryAddress);
    const notes = sanitizeString(req.body.notes);
    const requestedItems = Array.isArray(req.body.items) ? req.body.items : [];

    if (!customerName || customerName.length < 2) {
      return res.status(400).json({ message: 'Please provide your full name.' });
    }
    if (!isValidEmail(customerEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (!isValidPhone(customerPhone)) {
      return res.status(400).json({ message: 'Please provide a valid phone number.' });
    }
    if (requestedItems.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    const settings = (await SiteSettings.findOne({ key: 'default' }).lean()) || {
      taxPercentage: 5,
      deliverySupported: true,
      deliveryFee: 60,
      freeDeliveryThreshold: 1200,
    };

    if (orderType === 'Delivery') {
      if (!settings.deliverySupported) {
        return res.status(400).json({ message: 'Delivery is currently paused. Please choose Pickup.' });
      }
      if (!deliveryAddress || deliveryAddress.length < 8) {
        return res.status(400).json({ message: 'Please provide a complete delivery address.' });
      }
    }

    const paymentMethod =
      orderType === 'Delivery' ? 'Cash on Delivery' : 'Cash on Pickup';

    const productIds = requestedItems.map((item) => item.productId || item._id || item.product);
    const dbProducts = await Product.find({ _id: { $in: productIds } }).lean();
    const productMap = new Map(dbProducts.map((p) => [String(p._id), p]));

    const orderItems = [];
    let subtotal = 0;

    for (const item of requestedItems) {
      const id = String(item.productId || item._id || item.product || '');
      const quantity = Math.floor(Number(item.quantity));
      const product = productMap.get(id);

      if (!product) {
        return res.status(404).json({ message: 'One or more selected menu items could not be found.' });
      }
      if (!product.isAvailable) {
        return res.status(400).json({ message: `"${product.name}" is currently unavailable.` });
      }
      if (!quantity || quantity < 1 || quantity > 50) {
        return res.status(400).json({ message: `Invalid quantity for "${product.name}".` });
      }

      subtotal += product.price * quantity;
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity,
        dietaryType: product.dietaryType,
      });
    }

    const taxRate = Number(settings.taxPercentage ?? 5);
    const taxAmount = Math.round((subtotal * taxRate) / 100);
    const deliveryFee =
      orderType === 'Delivery' && subtotal < Number(settings.freeDeliveryThreshold ?? 1200)
        ? Number(settings.deliveryFee ?? 60)
        : 0;
    const totalAmount = subtotal + taxAmount + deliveryFee;

    let orderNumber = generateOrderNumber();
    while (await Order.exists({ orderNumber })) {
      orderNumber = generateOrderNumber();
    }

    const order = await Order.create({
      orderNumber,
      user: req.user ? req.user._id : null,
      customerName,
      customerEmail,
      customerPhone,
      orderType,
      deliveryAddress: orderType === 'Delivery' ? deliveryAddress : '',
      items: orderItems,
      subtotal,
      taxRate,
      taxAmount,
      deliveryFee,
      totalAmount,
      paymentMethod,
      notes,
      status: 'Pending',
    });

    return res.status(201).json({
      message: 'Your order has been placed with La Fiora.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      $or: [{ user: req.user._id }, { user: null, customerEmail: req.user.email }],
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.json(orders);
  } catch (error) {
    next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && ALLOWED_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.search && sanitizeString(req.query.search)) {
      const regex = new RegExp(sanitizeString(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ orderNumber: regex }, { customerName: regex }, { customerEmail: regex }];
    }

    const orders = await Order.find(filter)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();

    return res.json(orders);
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, paymentStatus } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (status) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid order status.' });
      }
      order.status = status;
      if (status === 'Completed') {
        order.paymentStatus = 'Paid';
      }
    }

    if (paymentStatus && ['Pending', 'Paid'].includes(paymentStatus)) {
      order.paymentStatus = paymentStatus;
    }

    await order.save();
    return res.json({
      message: `Order ${order.orderNumber} updated to ${order.status}.`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

const syncCart = async (req, res, next) => {
  try {
    const requestedItems = Array.isArray(req.body.items) ? req.body.items : [];
    const productIds = requestedItems
      .map((item) => item.productId || item._id)
      .filter(Boolean);

    const [dbProducts, settings] = await Promise.all([
      productIds.length
        ? Product.find({ _id: { $in: productIds } })
            .populate('category', 'name')
            .lean()
        : [],
      SiteSettings.findOne({ key: 'default' }).lean(),
    ]);

    const productMap = new Map(dbProducts.map((p) => [String(p._id), p]));
    const syncedItems = [];

    for (const item of requestedItems) {
      const id = String(item.productId || item._id || '');
      const prod = productMap.get(id);
      if (!prod) continue;
      const quantity = Math.max(1, Math.min(50, Math.floor(Number(item.quantity) || 1)));
      syncedItems.push({
        _id: String(prod._id),
        name: prod.name,
        price: prod.price,
        image: prod.image,
        dietaryType: prod.dietaryType,
        categoryName: prod.category?.name || '',
        isAvailable: prod.isAvailable,
        quantity,
      });
    }

    return res.json({
      items: syncedItems,
      taxPercentage: Number(settings?.taxPercentage ?? 5),
      deliverySupported: settings?.deliverySupported !== false,
      deliveryFee: Number(settings?.deliveryFee ?? 60),
      freeDeliveryThreshold: Number(settings?.freeDeliveryThreshold ?? 1200),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  syncCart,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
};
