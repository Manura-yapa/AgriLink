const express = require('express');
const protect = require('../middleware/auth');
const Crop = require('../models/Crop');
const Order = require('../models/Order');

const router = express.Router();

router.use(protect);

// Place an order atomically with race-condition prevention
router.post('/', async (req, res) => {
  try {
    const { cropId, quantity, deliveryAddress, notes } = req.body;
    const orderQty = Number(quantity);

    if (!cropId) {
      return res.status(400).json({ message: 'Crop ID is required' });
    }

    if (!orderQty || orderQty <= 0 || !Number.isInteger(orderQty)) {
      return res.status(400).json({ message: 'Quantity must be a positive whole number' });
    }

    // Atomic update to ensure no overselling occurs under concurrent requests
    const updatedCrop = await Crop.findOneAndUpdate(
      {
        _id: cropId,
        status: 'available',
        quantity: { $gte: orderQty }
      },
      {
        $inc: { quantity: -orderQty }
      },
      {
        new: true
      }
    );

    if (!updatedCrop) {
      const existingCrop = await Crop.findById(cropId);
      if (!existingCrop) {
        return res.status(404).json({ message: 'Crop listing not found' });
      }
      if (existingCrop.status !== 'available') {
        return res.status(400).json({ message: `Listing is ${existingCrop.status}` });
      }
      return res.status(400).json({
        message: `Insufficient stock. Only ${existingCrop.quantity} ${existingCrop.unit} available.`
      });
    }

    // Mark crop as sold if inventory reached 0
    if (updatedCrop.quantity === 0) {
      await Crop.findByIdAndUpdate(cropId, { status: 'sold' });
    }

    // Calculate total price based on unit price
    const total = Number((orderQty * updatedCrop.pricePerUnit).toFixed(2));

    const order = await Order.create({
      buyer: req.user._id,
      farmer: updatedCrop.farmer,
      crop: updatedCrop._id,
      quantity: orderQty,
      total,
      deliveryAddress: deliveryAddress || req.user.address || 'Address provided at checkout',
      notes: notes || '',
      status: 'pending'
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('crop', 'name category pricePerUnit unit image')
      .populate('farmer', 'name email phone location');

    res.status(201).json({
      message: 'Order placed successfully',
      order: populatedOrder,
      remainingStock: updatedCrop.quantity
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get orders placed by current user (buyer)
router.get('/my-orders', async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .populate('crop', 'name category pricePerUnit unit image location')
      .populate('farmer', 'name email phone location')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Buyer cancels their order and restores crop stock
router.patch('/:id/cancel', async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, buyer: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.status === 'cancelled') {
      return res.status(400).json({ message: 'Order is already cancelled' });
    }

    if (order.status === 'shipped' || order.status === 'completed') {
      return res.status(400).json({
        message: `Cannot cancel order after it has been ${order.status}`
      });
    }

    // Restore stock to crop
    await Crop.findByIdAndUpdate(order.crop, {
      $inc: { quantity: order.quantity },
      $set: { status: 'available' }
    });

    order.status = 'cancelled';
    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate('crop', 'name category pricePerUnit unit image')
      .populate('farmer', 'name email phone location');

    res.json({
      message: 'Order cancelled successfully and stock restored to inventory',
      order: populatedOrder
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single order
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('crop')
      .populate('buyer', 'name email phone address')
      .populate('farmer', 'name email phone location');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Only allow buyer, farmer, or admin to view
    const isBuyer = order.buyer._id.toString() === req.user._id.toString();
    const isFarmer = order.farmer._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isBuyer && !isFarmer && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
