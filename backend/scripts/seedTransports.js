const mongoose = require('mongoose');
const Transport = require('../models/Transport');
require('dotenv').config();

const sampleTransports = [
  {
    _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
    name: 'Express Bus A1',
    type: 'bus',
    description: 'Comfortable express bus service with AC and entertainment',
    image: 'https://via.placeholder.com/400x300/007bff/ffffff?text=Express+Bus',
    operator: 'Lanka Express',
    route: {
      from: 'Colombo',
      to: 'Kandy'
    },
    schedule: {
      departure: '08:00 AM',
      arrival: '11:00 AM',
      frequency: 'Daily',
      duration: '3 hours'
    },
    pricing: {
      adult: 150,
      currency: 'LKR'
    },
    status: 'active',
    features: ['AC', 'WiFi', 'Charging Ports', 'Entertainment'],
    capacity: {
      total: 50,
      available: 35
    },
    rating: {
      average: 4.2,
      count: 156
    }
  },
  {
    _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439012'),
    name: 'City Train Express',
    type: 'train',
    description: 'Fast intercity train service with comfortable seating',
    image: 'https://via.placeholder.com/400x300/28a745/ffffff?text=Express+Train',
    operator: 'Sri Lanka Railways',
    route: {
      from: 'Colombo Fort',
      to: 'Galle'
    },
    schedule: {
      departure: '07:30 AM',
      arrival: '09:45 AM',
      frequency: 'Daily',
      duration: '2 hours 15 minutes'
    },
    pricing: {
      adult: 100,
      currency: 'LKR'
    },
    status: 'active',
    features: ['AC', 'Restaurant Car', 'Observation Deck'],
    capacity: {
      total: 200,
      available: 120
    },
    rating: {
      average: 4.0,
      count: 89
    }
  },
  {
    _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439013'),
    name: 'Airport Shuttle',
    type: 'bus',
    description: 'Direct shuttle service to Bandaranaike International Airport',
    image: 'https://via.placeholder.com/400x300/ffc107/000000?text=Airport+Shuttle',
    operator: 'Airport Express',
    route: {
      from: 'Colombo City',
      to: 'BIA Airport'
    },
    schedule: {
      departure: '06:00 AM',
      arrival: '07:00 AM',
      frequency: 'Every 30 minutes',
      duration: '1 hour'
    },
    pricing: {
      adult: 200,
      currency: 'LKR'
    },
    status: 'active',
    features: ['AC', 'Luggage Space', 'Express Service'],
    capacity: {
      total: 30,
      available: 25
    },
    rating: {
      average: 4.5,
      count: 234
    }
  },
  {
    _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439014'),
    name: 'Sigiriya Rock Fortress',
    type: 'destination',
    description: 'Ancient rock fortress and palace ruins, UNESCO World Heritage Site',
    image: 'https://via.placeholder.com/400x300/dc3545/ffffff?text=Sigiriya+Rock',
    destination: 'Sigiriya, Matale District',
    pricing: {
      adult: 50,
      currency: 'LKR'
    },
    status: 'active',
    features: ['UNESCO Site', 'Ancient Frescoes', 'Lion\'s Gate', 'Mirror Wall'],
    rating: {
      average: 4.7,
      count: 1205
    }
  }
];

async function seedTransports() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing transports
    await Transport.deleteMany({});
    console.log('Cleared existing transport data');

    // Insert sample transports
    await Transport.insertMany(sampleTransports);
    console.log('Sample transport data inserted successfully');

    mongoose.connection.close();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error seeding transport data:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  seedTransports();
}

module.exports = { sampleTransports };