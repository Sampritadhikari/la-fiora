const Order = require('../models/Order');
const User = require('../models/User');
const Reservation = require('../models/Reservation');

const getDashboardStats = async (_req, res, next) => {
  try {
    const [
      revenueAgg,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalCustomers,
      activeReservations,
      recentOrders,
      recentReservations,
      popularProductsAgg,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { status: { $nin: ['Rejected', 'Cancelled'] } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ['Pending', 'Confirmed', 'Preparing', 'Ready'] } }),
      Order.countDocuments({ status: 'Completed' }),
      User.countDocuments({ role: 'customer' }),
      Reservation.countDocuments({ status: { $in: ['Pending', 'Confirmed'] } }),
      Order.find().sort({ createdAt: -1 }).limit(6).lean(),
      Reservation.find().sort({ createdAt: -1 }).limit(6).lean(),
      Order.aggregate([
        { $match: { status: { $nin: ['Rejected', 'Cancelled'] } } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            name: { $first: '$items.name' },
            image: { $first: '$items.image' },
            totalSold: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          },
        },
        { $sort: { totalSold: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

    return res.json({
      stats: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        pendingOrders,
        completedOrders,
        activeReservations,
      },
      recentOrders,
      recentReservations,
      popularProducts: popularProductsAgg,
    });
  } catch (error) {
    next(error);
  }
};

const getRevenueStats = async (_req, res, next) => {
  try {
    // Group last 7 days revenue + last 6 months revenue for clean chart views
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyAgg = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
          status: { $nin: ['Rejected', 'Cancelled'] },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const dailyMap = new Map(dailyAgg.map((d) => [d._id, d]));
    const dailySeries = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(sevenDaysAgo);
      d.setDate(sevenDaysAgo.getDate() + i);
      const iso = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
      const entry = dailyMap.get(iso);
      dailySeries.push({
        date: iso,
        label,
        revenue: entry ? entry.revenue : 0,
        orders: entry ? entry.orders : 0,
      });
    }

    return res.json({ dailySeries });
  } catch (error) {
    next(error);
  }
};

const getCustomersAdmin = async (_req, res, next) => {
  try {
    const [customers, orderAgg, reservationAgg] = await Promise.all([
      User.find({ role: 'customer' }).sort({ createdAt: -1 }).lean(),
      Order.aggregate([
        { $match: { user: { $ne: null } } },
        {
          $group: {
            _id: '$user',
            orderCount: { $sum: 1 },
            totalSpent: { $sum: '$totalAmount' },
          },
        },
      ]),
      Reservation.aggregate([
        { $match: { user: { $ne: null } } },
        { $group: { _id: '$user', reservationCount: { $sum: 1 } } },
      ]),
    ]);

    const orderMap = new Map(orderAgg.map((o) => [String(o._id), o]));
    const resMap = new Map(reservationAgg.map((r) => [String(r._id), r.reservationCount]));

    const enriched = customers.map((c) => {
      const ord = orderMap.get(String(c._id));
      return {
        ...c,
        orderCount: ord ? ord.orderCount : 0,
        totalSpent: ord ? ord.totalSpent : 0,
        reservationCount: resMap.get(String(c._id)) || 0,
      };
    });

    return res.json(enriched);
  } catch (error) {
    next(error);
  }
};

const getCustomerDetailsAdmin = async (req, res, next) => {
  try {
    const customer = await User.findById(req.params.id).lean();
    if (!customer || customer.role !== 'customer') {
      return res.status(404).json({ message: 'Customer not found.' });
    }

    const [orders, reservations] = await Promise.all([
      Order.find({
        $or: [{ user: customer._id }, { user: null, customerEmail: customer.email }],
      })
        .sort({ createdAt: -1 })
        .lean(),
      Reservation.find({
        $or: [{ user: customer._id }, { user: null, email: customer.email }],
      })
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return res.json({ customer, orders, reservations });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getRevenueStats,
  getCustomersAdmin,
  getCustomerDetailsAdmin,
};
