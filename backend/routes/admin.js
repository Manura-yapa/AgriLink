const express = require('express');
const protect = require('../middleware/auth');
const User = require('../models/User');
const Crop = require('../models/Crop');
const Order = require('../models/Order');

const router = express.Router();

// Middleware: Require authentication and Admin role
router.use(protect);

const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Administrator privileges required.' });
  }
  next();
};

router.use(requireAdmin);

// 1. System Overview Metrics
router.get('/overview', async (req, res) => {
  try {
    const [users, crops, orders] = await Promise.all([
      User.find({}).select('-password'),
      Crop.find({}).populate('farmer', 'name email'),
      Order.find({}).populate('crop', 'name pricePerUnit')
    ]);

    const farmersCount = users.filter((u) => u.role === 'farmer').length;
    const buyersCount = users.filter((u) => u.role === 'buyer').length;
    const adminsCount = users.filter((u) => u.role === 'admin').length;

    const availableCropsCount = crops.filter((c) => c.status === 'available').length;
    const hiddenCropsCount = crops.filter((c) => c.status === 'hidden').length;
    const soldCropsCount = crops.filter((c) => c.status === 'sold').length;

    const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
    const completedOrdersCount = orders.filter((o) => o.status === 'completed').length;
    const cancelledOrdersCount = orders.filter((o) => o.status === 'cancelled').length;

    const totalRevenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    res.json({
      totalUsers: users.length,
      farmersCount,
      buyersCount,
      adminsCount,
      totalCrops: crops.length,
      availableCropsCount,
      hiddenCropsCount,
      soldCropsCount,
      totalOrders: orders.length,
      pendingOrdersCount,
      completedOrdersCount,
      cancelledOrdersCount,
      totalRevenue
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. User Management - Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. User Management - Update user role
router.patch('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!['farmer', 'buyer', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Must be farmer, buyer, or admin.' });
    }

    if (req.user._id.toString() === req.params.id && role !== 'admin') {
      return res.status(400).json({ message: 'You cannot revoke your own administrator role.' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: `User role updated to ${role} successfully`, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. User Management - Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({ message: 'You cannot delete your own admin account.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete associated crops if farmer
    await Crop.deleteMany({ farmer: user._id });
    await User.findByIdAndDelete(req.params.id);

    res.json({ message: `User ${user.name} and their records were removed successfully` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Crop Moderation - Get all crops across all farmers
router.get('/crops', async (req, res) => {
  try {
    const crops = await Crop.find({})
      .populate('farmer', 'name email phone location')
      .sort({ createdAt: -1 });
    res.json(crops);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Crop Moderation - Toggle crop visibility (Hide / Unhide)
router.patch('/crops/:id/visibility', async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);
    if (!crop) {
      return res.status(404).json({ message: 'Crop not found' });
    }

    if (crop.status === 'available') {
      crop.status = 'hidden';
    } else if (crop.status === 'hidden') {
      crop.status = crop.quantity > 0 ? 'available' : 'sold';
    } else {
      return res.status(400).json({ message: `Cannot toggle visibility for sold or reserved crop` });
    }

    await crop.save();
    const updated = await Crop.findById(crop._id).populate('farmer', 'name email phone location');
    res.json({ message: `Crop status updated to ${crop.status}`, crop: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Crop Moderation - Delete any crop listing
router.delete('/crops/:id', async (req, res) => {
  try {
    const crop = await Crop.findByIdAndDelete(req.params.id);
    if (!crop) {
      return res.status(404).json({ message: 'Crop not found' });
    }
    res.json({ message: `Listing "${crop.name}" deleted successfully` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Order Management - Get all orders across the entire platform
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('buyer', 'name email phone address')
      .populate('farmer', 'name email phone location')
      .populate('crop', 'name category pricePerUnit unit image')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Order Management - Update order status (with stock restoration on cancellation)
router.patch('/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'confirmed', 'shipped', 'completed', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${allowed.join(', ')}` });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const previousStatus = order.status;

    // Restore stock if transitioning to cancelled
    if (status === 'cancelled' && previousStatus !== 'cancelled') {
      await Crop.findByIdAndUpdate(order.crop, {
        $inc: { quantity: order.quantity },
        $set: { status: 'available' }
      });
    }

    // Attempt to decrement stock if un-cancelling
    if (previousStatus === 'cancelled' && status !== 'cancelled') {
      const crop = await Crop.findOneAndUpdate(
        { _id: order.crop, quantity: { $gte: order.quantity } },
        { $inc: { quantity: -order.quantity } },
        { new: true }
      );
      if (!crop) {
        return res.status(400).json({ message: 'Insufficient stock to reactivate order' });
      }
    }

    order.status = status;
    await order.save();

    const updated = await Order.findById(order._id)
      .populate('buyer', 'name email phone address')
      .populate('farmer', 'name email phone location')
      .populate('crop', 'name category pricePerUnit unit image');

    res.json({
      message: `Order status set to ${status}${status === 'cancelled' ? ' and crop stock restored' : ''}`,
      order: updated
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
