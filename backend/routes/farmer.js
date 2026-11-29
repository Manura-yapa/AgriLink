const express = require('express');
const protect = require('../middleware/auth');
const Crop = require('../models/Crop');
const Order = require('../models/Order');

const router = express.Router();

router.use(protect);

// Middleware to ensure user has farmer or admin role
const requireFarmer = (req, res, next) => {
  if (req.user.role !== 'farmer' && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Farmer account required.' });
  }
  next();
};

router.use(requireFarmer);

// Farmer summary metrics
router.get('/summary', async (req, res) => {
  try {
    const farmerId = req.user._id;

    const [listings, orders] = await Promise.all([
      Crop.find({ farmer: farmerId }),
      Order.find({ farmer: farmerId }).populate('crop')
    ]);

    const availableCount = listings.filter(c => c.status === 'available').length;
    const hiddenCount = listings.filter(c => c.status === 'hidden').length;
    const soldCount = listings.filter(c => c.status === 'sold').length;

    const completedOrders = orders.filter(o => o.status === 'completed');
    const pendingOrders = orders.filter(o => o.status === 'pending');
    const totalRevenue = orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    res.json({
      name: req.user.name,
      listingsCount: listings.length,
      availableCount,
      hiddenCount,
      soldCount,
      totalOrders: orders.length,
      pendingOrdersCount: pendingOrders.length,
      completedOrdersCount: completedOrders.length,
      totalRevenue
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all listings for the logged-in farmer
router.get('/listings', async (req, res) => {
  try {
    const listings = await Crop.find({ farmer: req.user._id }).sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new crop listing with photo support
router.post('/listings', async (req, res) => {
  try {
    const {
      name,
      category,
      quantity,
      unit,
      pricePerUnit,
      location,
      image,
      description,
      harvestDate
    } = req.body;

    if (!name || !category || quantity === undefined || !pricePerUnit) {
      return res.status(400).json({
        message: 'Name, category, quantity, and price per unit are required.'
      });
    }

    const crop = await Crop.create({
      farmer: req.user._id,
      name: name.trim(),
      category: category.trim(),
      quantity: Number(quantity),
      unit: unit || 'kg',
      pricePerUnit: Number(pricePerUnit),
      location: location || req.user.address || 'Local farm',
      image: image || '',
      description: description || '',
      harvestDate: harvestDate ? new Date(harvestDate) : new Date(),
      status: Number(quantity) > 0 ? 'available' : 'sold'
    });

    res.status(201).json(crop);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Edit existing crop listing
router.put('/listings/:id', async (req, res) => {
  try {
    const crop = await Crop.findOne({ _id: req.params.id, farmer: req.user._id });
    if (!crop) {
      return res.status(404).json({ message: 'Crop listing not found or unauthorized' });
    }

    const {
      name,
      category,
      quantity,
      unit,
      pricePerUnit,
      location,
      image,
      description,
      harvestDate,
      status
    } = req.body;

    if (name) crop.name = name.trim();
    if (category) crop.category = category.trim();
    if (quantity !== undefined) {
      crop.quantity = Number(quantity);
      if (crop.quantity === 0 && crop.status === 'available') {
        crop.status = 'sold';
      } else if (crop.quantity > 0 && crop.status === 'sold') {
        crop.status = 'available';
      }
    }
    if (unit) crop.unit = unit;
    if (pricePerUnit !== undefined) crop.pricePerUnit = Number(pricePerUnit);
    if (location !== undefined) crop.location = location;
    if (image !== undefined) crop.image = image;
    if (description !== undefined) crop.description = description;
    if (harvestDate) crop.harvestDate = new Date(harvestDate);
    if (status && ['available', 'hidden', 'sold', 'reserved'].includes(status)) {
      crop.status = status;
    }

    await crop.save();
    res.json({ message: 'Listing updated successfully', crop });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle hide/unhide listing
router.patch('/listings/:id/toggle-visibility', async (req, res) => {
  try {
    const crop = await Crop.findOne({ _id: req.params.id, farmer: req.user._id });
    if (!crop) {
      return res.status(404).json({ message: 'Crop listing not found' });
    }

    if (crop.status === 'available') {
      crop.status = 'hidden';
    } else if (crop.status === 'hidden') {
      crop.status = crop.quantity > 0 ? 'available' : 'sold';
    } else {
      return res.status(400).json({
        message: `Cannot toggle visibility when crop status is ${crop.status}`
      });
    }

    await crop.save();
    res.json({
      message: `Crop listing is now ${crop.status}`,
      crop
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a listing
router.delete('/listings/:id', async (req, res) => {
  try {
    const crop = await Crop.findOne({ _id: req.params.id, farmer: req.user._id });
    if (!crop) {
      return res.status(404).json({ message: 'Crop listing not found' });
    }

    // Check if there are active orders
    const activeOrder = await Order.findOne({
      crop: crop._id,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (activeOrder) {
      return res.status(400).json({
        message: 'Cannot delete crop with active pending or confirmed orders. You can hide it instead.'
      });
    }

    await Crop.findByIdAndDelete(crop._id);
    res.json({ message: 'Listing deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get farmer's orders
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find({ farmer: req.user._id })
      .populate('buyer', 'name email phone address')
      .populate('crop', 'name category pricePerUnit unit image')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Farmer updates order status (pending, confirmed, shipped, completed, cancelled)
// Cancelling restores crop stock!
router.patch('/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'confirmed', 'shipped', 'completed', 'cancelled'];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${allowed.join(', ')}` });
    }

    const order = await Order.findOne({ _id: req.params.id, farmer: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const previousStatus = order.status;
    if (previousStatus === 'completed' && status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot cancel an already completed order.' });
    }

    // If order is transitioning to cancelled, restore crop stock atomically!
    if (status === 'cancelled' && previousStatus !== 'cancelled') {
      await Crop.findByIdAndUpdate(order.crop, {
        $inc: { quantity: order.quantity },
        $set: { status: 'available' }
      });
    }

    // If un-cancelling a cancelled order (edge case), attempt to re-reserve stock
    if (previousStatus === 'cancelled' && status !== 'cancelled') {
      const crop = await Crop.findOneAndUpdate(
        { _id: order.crop, quantity: { $gte: order.quantity } },
        { $inc: { quantity: -order.quantity } },
        { new: true }
      );
      if (!crop) {
        return res.status(400).json({
          message: 'Cannot reactivate order: insufficient stock available in inventory.'
        });
      }
    }

    order.status = status;
    await order.save();

    const updated = await Order.findById(order._id)
      .populate('buyer', 'name email phone address')
      .populate('crop', 'name category pricePerUnit unit image');

    res.json({
      message: `Order status updated to ${status}${status === 'cancelled' ? ' and crop stock restored' : ''}`,
      order: updated
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
