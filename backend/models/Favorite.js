const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  transportId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transport',
    required: [true, 'Transport ID is required']
  },
  notes: {
    type: String,
    maxlength: [200, 'Notes cannot be more than 200 characters']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Ensure unique favorites per user-transport combination
favoriteSchema.index({ userId: 1, transportId: 1 }, { unique: true });

// Populate transport data by default
favoriteSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'transportId',
    select: '-__v'
  });
  next();
});

module.exports = mongoose.model('Favorite', favoriteSchema);