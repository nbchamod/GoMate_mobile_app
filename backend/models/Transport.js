const mongoose = require('mongoose');

const transportSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Transport name is required'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  type: {
    type: String,
    required: [true, 'Transport type is required'],
    enum: ['bus', 'train', 'metro', 'flight', 'destination'],
    lowercase: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  image: {
    type: String,
    required: [true, 'Image URL is required']
  },
  operator: {
    type: String,
    required: function() {
      return this.type !== 'destination';
    },
    trim: true
  },
  route: {
    from: {
      type: String,
      required: function() {
        return this.type !== 'destination';
      }
    },
    to: {
      type: String,
      required: function() {
        return this.type !== 'destination';
      }
    }
  },
  destination: {
    type: String,
    required: function() {
      return this.type === 'destination';
    }
  },
  schedule: {
    departure: String,
    arrival: String,
    frequency: String,
    duration: String
  },
  pricing: {
    adult: {
      type: Number,
      required: [true, 'Adult price is required'],
      min: [0, 'Price cannot be negative']
    },
    child: {
      type: Number,
      default: function() {
        return this.pricing?.adult * 0.5;
      }
    },
    currency: {
      type: String,
      default: 'LKR'
    }
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance', 'delayed', 'cancelled'],
    default: 'active'
  },
  features: [{
    type: String,
    trim: true
  }],
  contact: {
    phone: String,
    email: String,
    website: String
  },
  location: {
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    address: String,
    city: String,
    province: String
  },
  ratings: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better performance
transportSchema.index({ type: 1, status: 1 });
transportSchema.index({ 'route.from': 1, 'route.to': 1 });
transportSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Transport', transportSchema);