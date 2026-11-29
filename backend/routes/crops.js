const express = require('express');
const Crop = require('../models/Crop');

const router = express.Router();

// Get public crop listings (search, filter, sort)
router.get('/', async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sort, status } = req.query;

    const query = {};

    // By default, only show available crops to buyers unless specified
    if (status) {
      query.status = status;
    } else {
      query.status = 'available';
    }

    if (category && category !== 'All') {
      query.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: regex },
        { category: regex },
        { location: regex },
        { description: regex }
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.pricePerUnit = {};
      if (minPrice !== undefined && minPrice !== '') {
        query.pricePerUnit.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== '') {
        query.pricePerUnit.$lte = Number(maxPrice);
      }
    }

    let sortOptions = { createdAt: -1 };
    if (sort === 'price_asc') sortOptions = { pricePerUnit: 1 };
    if (sort === 'price_desc') sortOptions = { pricePerUnit: -1 };
    if (sort === 'newest') sortOptions = { createdAt: -1 };
    if (sort === 'quantity_desc') sortOptions = { quantity: -1 };

    const crops = await Crop.find(query)
      .populate('farmer', 'name email phone location')
      .sort(sortOptions);

    res.json(crops);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get unique categories of currently available crops
router.get('/categories', async (req, res) => {
  try {
    const categories = await Crop.distinct('category', { status: 'available' });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single crop details
router.get('/:id', async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id)
      .populate('farmer', 'name email phone location bio');

    if (!crop) {
      return res.status(404).json({ message: 'Crop listing not found' });
    }

    res.json(crop);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
