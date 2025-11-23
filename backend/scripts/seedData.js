const mongoose = require('mongoose');
const Transport = require('../models/Transport');
require('dotenv').config();

const sampleTransports = [
  {
    name: "Express Bus to Kandy",
    type: "bus",
    description: "Comfortable air-conditioned express bus service connecting Colombo to Kandy with stops at major towns along the route.",
    image: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=400",
    operator: "SLTB Express",
    route: {
      from: "Colombo",
      to: "Kandy"
    },
    schedule: {
      departure: "06:30 AM",
      arrival: "09:30 AM",
      frequency: "Every 30 minutes",
      duration: "3 hours"
    },
    pricing: {
      adult: 250,
      child: 125,
      currency: "LKR"
    },
    status: "active",
    features: ["AC", "WiFi", "Comfortable Seats", "USB Charging"],
    contact: {
      phone: "+94-11-123-4567",
      email: "info@sltbexpress.lk"
    },
    location: {
      coordinates: {
        latitude: 6.9271,
        longitude: 79.8612
      },
      address: "Pettah Bus Terminal",
      city: "Colombo",
      province: "Western"
    },
    ratings: {
      average: 4.2,
      count: 156
    }
  },
  {
    name: "Blue Line Train",
    type: "train",
    description: "Scenic train journey from Colombo to Ella through the beautiful hill country with stunning mountain views.",
    image: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=400",
    operator: "Sri Lanka Railways",
    route: {
      from: "Colombo Fort",
      to: "Ella"
    },
    schedule: {
      departure: "05:55 AM",
      arrival: "12:45 PM",
      frequency: "Daily",
      duration: "6 hours 50 minutes"
    },
    pricing: {
      adult: 180,
      child: 90,
      currency: "LKR"
    },
    status: "active",
    features: ["Observation Car", "Dining Car", "Reserved Seating"],
    contact: {
      phone: "+94-11-243-2215",
      website: "www.railway.gov.lk"
    },
    location: {
      coordinates: {
        latitude: 6.9344,
        longitude: 79.8428
      },
      address: "Colombo Fort Railway Station",
      city: "Colombo",
      province: "Western"
    },
    ratings: {
      average: 4.8,
      count: 89
    }
  },
  {
    name: "Colombo Metro Red Line",
    type: "metro",
    description: "Modern metro rail system connecting various parts of Colombo city with fast and efficient transportation.",
    image: "https://images.unsplash.com/photo-1581262208435-1b9c0b9a0d4f?w=400",
    operator: "Western Province Megapolis Transport",
    route: {
      from: "Colombo Fort",
      to: "Malabe"
    },
    schedule: {
      departure: "05:30 AM",
      arrival: "11:30 PM",
      frequency: "Every 8 minutes",
      duration: "45 minutes"
    },
    pricing: {
      adult: 40,
      child: 20,
      currency: "LKR"
    },
    status: "active",
    features: ["AC", "Digital Displays", "CCTV", "Priority Seating"],
    contact: {
      phone: "+94-11-567-8900",
      email: "info@metro.gov.lk"
    },
    location: {
      coordinates: {
        latitude: 6.9344,
        longitude: 79.8428
      },
      address: "Colombo Fort Metro Station",
      city: "Colombo",
      province: "Western"
    },
    ratings: {
      average: 4.5,
      count: 234
    }
  },
  {
    name: "SriLankan Airlines Flight",
    type: "flight",
    description: "International flight service connecting Colombo to various destinations worldwide with premium service.",
    image: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400",
    operator: "SriLankan Airlines",
    route: {
      from: "Colombo (CMB)",
      to: "Dubai (DXB)"
    },
    schedule: {
      departure: "02:25 AM",
      arrival: "05:50 AM",
      frequency: "Daily",
      duration: "4 hours 25 minutes"
    },
    pricing: {
      adult: 45000,
      child: 36000,
      currency: "LKR"
    },
    status: "active",
    features: ["In-flight Entertainment", "Meals", "WiFi", "Duty Free"],
    contact: {
      phone: "+94-11-773-1701",
      website: "www.srilankan.com"
    },
    location: {
      coordinates: {
        latitude: 7.1808,
        longitude: 79.8841
      },
      address: "Bandaranaike International Airport",
      city: "Katunayake",
      province: "Western"
    },
    ratings: {
      average: 4.1,
      count: 67
    }
  },
  {
    name: "Sigiriya Rock Fortress",
    type: "destination",
    description: "Ancient rock fortress and UNESCO World Heritage site featuring magnificent frescoes and stunning views.",
    image: "https://images.unsplash.com/photo-1566133913995-975b644a8a34?w=400",
    destination: "Sigiriya",
    pricing: {
      adult: 3900,
      child: 1950,
      currency: "LKR"
    },
    status: "active",
    features: ["UNESCO Site", "Museum", "Guided Tours", "Photography"],
    contact: {
      phone: "+94-66-567-0011",
      website: "www.sigiriya.lk"
    },
    location: {
      coordinates: {
        latitude: 7.9568,
        longitude: 80.7592
      },
      address: "Sigiriya Archaeological Site",
      city: "Dambulla",
      province: "Central"
    },
    ratings: {
      average: 4.7,
      count: 312
    }
  },
  {
    name: "Local Bus to Galle",
    type: "bus",
    description: "Regular bus service along the coastal route from Colombo to Galle with multiple stops.",
    image: "https://images.unsplash.com/photo-1494515843206-f3117d3f51b7?w=400",
    operator: "SLTB Southern",
    route: {
      from: "Colombo",
      to: "Galle"
    },
    schedule: {
      departure: "06:00 AM",
      arrival: "08:30 AM",
      frequency: "Every 20 minutes",
      duration: "2.5 hours"
    },
    pricing: {
      adult: 120,
      child: 60,
      currency: "LKR"
    },
    status: "active",
    features: ["Coastal Views", "Regular Service", "Affordable"],
    contact: {
      phone: "+94-91-222-3456"
    },
    location: {
      coordinates: {
        latitude: 6.9271,
        longitude: 79.8612
      },
      address: "Bastian Mawatha Bus Terminal",
      city: "Colombo",
      province: "Western"
    },
    ratings: {
      average: 3.8,
      count: 92
    }
  },
  {
    name: "Temple of Tooth",
    type: "destination",
    description: "Sacred Buddhist temple housing a relic of the tooth of Buddha in the royal palace complex of Kandy.",
    image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=400",
    destination: "Kandy",
    pricing: {
      adult: 1500,
      child: 750,
      currency: "LKR"
    },
    status: "active",
    features: ["Sacred Site", "Cultural Shows", "Museum", "Architecture"],
    contact: {
      phone: "+94-81-223-4226",
      website: "www.sridaladamaligawa.lk"
    },
    location: {
      coordinates: {
        latitude: 7.2936,
        longitude: 80.6403
      },
      address: "Sri Dalada Maligawa",
      city: "Kandy",
      province: "Central"
    },
    ratings: {
      average: 4.6,
      count: 198
    }
  },
  {
    name: "Intercity Express Train",
    type: "train",
    description: "Fast intercity train service connecting major cities with comfortable seating and modern amenities.",
    image: "https://images.unsplash.com/photo-1464207687429-7505649dae38?w=400",
    operator: "Sri Lanka Railways",
    route: {
      from: "Colombo Fort",
      to: "Anuradhapura"
    },
    schedule: {
      departure: "07:20 AM",
      arrival: "11:35 AM",
      frequency: "Daily",
      duration: "4 hours 15 minutes"
    },
    pricing: {
      adult: 300,
      child: 150,
      currency: "LKR"
    },
    status: "active",
    features: ["AC Coaches", "Reserved Seating", "Onboard Service"],
    contact: {
      phone: "+94-11-243-2215",
      website: "www.railway.gov.lk"
    },
    location: {
      coordinates: {
        latitude: 6.9344,
        longitude: 79.8428
      },
      address: "Colombo Fort Railway Station",
      city: "Colombo",
      province: "Western"
    },
    ratings: {
      average: 4.3,
      count: 76
    }
  }
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing transport data
    await Transport.deleteMany({});
    console.log('🗑️  Cleared existing transport data');

    // Insert sample data
    const insertedTransports = await Transport.insertMany(sampleTransports);
    console.log(`📦 Inserted ${insertedTransports.length} transport items`);

    console.log('🎉 Database seeding completed successfully!');
    console.log(`
📊 Summary:
- Transport Items: ${insertedTransports.length}
- Types: Bus (${insertedTransports.filter(t => t.type === 'bus').length}), 
         Train (${insertedTransports.filter(t => t.type === 'train').length}), 
         Metro (${insertedTransports.filter(t => t.type === 'metro').length}), 
         Flight (${insertedTransports.filter(t => t.type === 'flight').length}), 
         Destinations (${insertedTransports.filter(t => t.type === 'destination').length})
    `);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();