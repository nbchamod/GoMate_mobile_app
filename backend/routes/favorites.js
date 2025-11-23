const express = require('express');
const Favorite = require('../models/Favorite');
const Transport = require('../models/Transport');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/favorites
// @desc    Get user's favorite transport items
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const favorites = await Favorite.find({ 
      userId: req.user._id, 
      isActive: true 
    }).populate('transportId');

    // Format response to match mobile app structure
    const formattedFavorites = favorites.map(fav => ({
      id: fav._id,
      userId: fav.userId,
      transportId: fav.transportId._id,
      transport: fav.transportId,
      notes: fav.notes,
      createdAt: fav.createdAt
    }));

    res.json({
      success: true,
      data: formattedFavorites
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching favorites',
      error: error.message
    });
  }
});

// @route   POST /api/favorites
// @desc    Add transport item to favorites
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { transportId, notes } = req.body;

    // Check if transport exists
    const transport = await Transport.findById(transportId);
    if (!transport || !transport.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Transport item not found'
      });
    }

    // Check if already in favorites
    const existingFavorite = await Favorite.findOne({
      userId: req.user._id,
      transportId,
      isActive: true
    });

    if (existingFavorite) {
      return res.status(400).json({
        success: false,
        message: 'Transport item already in favorites'
      });
    }

    // Create favorite
    const favorite = new Favorite({
      userId: req.user._id,
      transportId,
      notes
    });

    await favorite.save();
    await favorite.populate('transportId');

    const formattedFavorite = {
      id: favorite._id,
      userId: favorite.userId,
      transportId: favorite.transportId._id,
      transport: favorite.transportId,
      notes: favorite.notes,
      createdAt: favorite.createdAt
    };

    res.status(201).json({
      success: true,
      message: 'Added to favorites successfully',
      data: formattedFavorite
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error adding to favorites',
      error: error.message
    });
  }
});

// @route   DELETE /api/favorites/:id
// @desc    Remove from favorites
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const favorite = await Favorite.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id
      },
      { isActive: false },
      { new: true }
    );

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found'
      });
    }

    res.json({
      success: true,
      message: 'Removed from favorites successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error removing from favorites',
      error: error.message
    });
  }
});

// @route   DELETE /api/favorites/transport/:transportId
// @desc    Remove from favorites by transport ID
// @access  Private
router.delete('/transport/:transportId', auth, async (req, res) => {
  try {
    const favorite = await Favorite.findOneAndUpdate(
      {
        transportId: req.params.transportId,
        userId: req.user._id,
        isActive: true
      },
      { isActive: false },
      { new: true }
    );

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found'
      });
    }

    res.json({
      success: true,
      message: 'Removed from favorites successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error removing from favorites',
      error: error.message
    });
  }
});

// @route   DELETE /api/favorites
// @desc    Clear all favorites
// @access  Private
router.delete('/', auth, async (req, res) => {
  try {
    await Favorite.updateMany(
      { userId: req.user._id, isActive: true },
      { isActive: false }
    );

    res.json({
      success: true,
      message: 'All favorites cleared successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error clearing favorites',
      error: error.message
    });
  }
});

// @route   PUT /api/favorites/:id
// @desc    Update favorite notes
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const { notes } = req.body;

    const favorite = await Favorite.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id,
        isActive: true
      },
      { notes },
      { new: true }
    ).populate('transportId');

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found'
      });
    }

    const formattedFavorite = {
      id: favorite._id,
      userId: favorite.userId,
      transportId: favorite.transportId._id,
      transport: favorite.transportId,
      notes: favorite.notes,
      createdAt: favorite.createdAt
    };

    res.json({
      success: true,
      message: 'Favorite updated successfully',
      data: formattedFavorite
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error updating favorite',
      error: error.message
    });
  }
});

module.exports = router;