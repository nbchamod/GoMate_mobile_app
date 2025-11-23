const express = require('express');
const Transport = require('../models/Transport');
const auth = require('../middleware/auth');
const { validateTransport } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/transport
// @desc    Get all transport items with optional filtering and pagination
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      type,
      operator,
      search,
      status = 'active',
      minPrice,
      maxPrice,
      from,
      to
    } = req.query;

    // Build filter object
    const filter = { isActive: true };
    
    if (type && type !== 'all') {
      filter.type = type;
    }
    
    if (operator) {
      filter.operator = new RegExp(operator, 'i');
    }
    
    if (status) {
      filter.status = status;
    }
    
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { operator: new RegExp(search, 'i') }
      ];
    }
    
    if (from) {
      filter['route.from'] = new RegExp(from, 'i');
    }
    
    if (to) {
      filter['route.to'] = new RegExp(to, 'i');
    }
    
    if (minPrice || maxPrice) {
      filter['pricing.adult'] = {};
      if (minPrice) filter['pricing.adult'].$gte = parseFloat(minPrice);
      if (maxPrice) filter['pricing.adult'].$lte = parseFloat(maxPrice);
    }

    // Execute query with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [items, total] = await Promise.all([
      Transport.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Transport.countDocuments(filter)
    ]);

    // Get filter options
    const [types, operators, priceRange] = await Promise.all([
      Transport.distinct('type', { isActive: true }),
      Transport.distinct('operator', { isActive: true, operator: { $ne: null } }),
      Transport.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            min: { $min: '$pricing.adult' },
            max: { $max: '$pricing.adult' }
          }
        }
      ])
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        items,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages
        },
        filters: {
          types,
          operators: operators.filter(Boolean),
          priceRange: priceRange[0] || { min: 0, max: 10000 }
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching transport data',
      error: error.message
    });
  }
});

// @route   GET /api/transport/:id
// @desc    Get single transport item
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const transport = await Transport.findById(req.params.id);
    
    if (!transport || !transport.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Transport item not found'
      });
    }

    res.json({
      success: true,
      data: transport
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching transport details',
      error: error.message
    });
  }
});

// @route   POST /api/transport
// @desc    Create new transport item
// @access  Private (Admin only - you can add admin middleware later)
router.post('/', auth, validateTransport, async (req, res) => {
  try {
    const transport = new Transport(req.body);
    await transport.save();

    res.status(201).json({
      success: true,
      message: 'Transport item created successfully',
      data: transport
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error creating transport item',
      error: error.message
    });
  }
});

// @route   PUT /api/transport/:id
// @desc    Update transport item
// @access  Private (Admin only)
router.put('/:id', auth, async (req, res) => {
  try {
    const transport = await Transport.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!transport) {
      return res.status(404).json({
        success: false,
        message: 'Transport item not found'
      });
    }

    res.json({
      success: true,
      message: 'Transport item updated successfully',
      data: transport
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error updating transport item',
      error: error.message
    });
  }
});

// @route   DELETE /api/transport/:id
// @desc    Delete transport item (soft delete)
// @access  Private (Admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const transport = await Transport.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!transport) {
      return res.status(404).json({
        success: false,
        message: 'Transport item not found'
      });
    }

    res.json({
      success: true,
      message: 'Transport item deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error deleting transport item',
      error: error.message
    });
  }
});

module.exports = router;