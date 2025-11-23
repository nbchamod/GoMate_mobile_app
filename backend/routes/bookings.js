const express = require('express');
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Booking = require('../models/Booking');
const Transport = require('../models/Transport');

const router = express.Router();

// @route   POST /api/bookings
// @desc    Create a new booking
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { transportId, passengers, date, contactNumber, specialRequests } = req.body;

    console.log('Booking request:', { transportId, passengers, date, contactNumber, userId: req.user._id });

    // Validate required fields
    if (!transportId || !passengers || !date || !contactNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required booking details'
      });
    }

    // For demo purposes, we'll create a mock transport if it doesn't exist
    let transport;
    let transportObjectId;
    
    try {
      // Try to find transport by ID first
      transport = await Transport.findById(transportId);
      if (transport) {
        console.log('Transport found:', transport.name);
        transportObjectId = transport._id;
      }
    } catch (error) {
      console.log('Transport find error (likely invalid ObjectId):', error.message);
    }

    if (!transport) {
      console.log('Transport not found in database, creating mock transport for ID:', transportId);
      // Create a new transport document for this booking
      transport = new Transport({
        name: `Transport #${transportId}`,
        type: 'bus',
        route: { from: 'City A', to: 'City B' },
        pricing: { adult: 100 },
        description: 'Mock transport created for booking',
        isActive: true
      });
      
      try {
        await transport.save();
        transportObjectId = transport._id;
        console.log('Mock transport created with ObjectId:', transportObjectId);
      } catch (saveError) {
        console.error('Error creating mock transport:', saveError);
        // Use a dummy ObjectId if we can't create the transport
        transportObjectId = new mongoose.Types.ObjectId();
      }
    }

    // Calculate total price - handle both old and new schema
    const pricePerPerson = transport.pricing?.adult || transport.price || 100;
    const totalPrice = pricePerPerson * parseInt(passengers);

    // Create booking
    const booking = new Booking({
      user: req.user._id,
      transport: transportObjectId,
      passengers: parseInt(passengers),
      date: new Date(date),
      contactNumber,
      specialRequests: specialRequests || '',
      totalPrice,
      status: 'confirmed'
    });

    await booking.save();

    console.log('Booking created successfully:', booking._id);

    // Return booking with transport details
    const bookingWithTransport = {
      ...booking.toObject(),
      transport: {
        _id: transport._id,
        name: transport.name,
        type: transport.type,
        from: transport.route?.from || transport.from || 'Unknown',
        to: transport.route?.to || transport.to || 'Unknown',
        price: pricePerPerson
      }
    };

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: {
        booking: bookingWithTransport
      }
    });
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating booking',
      error: error.message
    });
  }
});

// @route   GET /api/bookings
// @desc    Get user's bookings
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('transport')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        bookings
      }
    });
  } catch (error) {
    console.error('Fetch bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching bookings',
      error: error.message
    });
  }
});

// @route   GET /api/bookings/:id
// @desc    Get specific booking
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('transport');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: {
        booking
      }
    });
  } catch (error) {
    console.error('Fetch booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching booking',
      error: error.message
    });
  }
});

// @route   PUT /api/bookings/:id/cancel
// @desc    Cancel a booking
// @access  Private
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    await booking.populate('transport');

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: {
        booking
      }
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error cancelling booking',
      error: error.message
    });
  }
});

module.exports = router;