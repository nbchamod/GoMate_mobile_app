# GoMate Backend API

A comprehensive backend API for the GoMate mobile application, built with Node.js, Express, and MongoDB.

## Features

- 🔐 **Authentication & Authorization** - JWT-based auth with refresh tokens
- 🚌 **Transport Management** - CRUD operations for transport items
- ❤️ **Favorites System** - User can save and manage favorite transport
- 👤 **User Management** - Profile management and preferences
- 🔍 **Advanced Search** - Filter by type, operator, price, route
- 📄 **Pagination** - Efficient data loading
- 🛡️ **Security** - Helmet, CORS, rate limiting, input validation
- 📊 **Comprehensive API** - RESTful endpoints with proper error handling

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh JWT token

### Transport
- `GET /api/transport` - Get all transport items (with filtering & pagination)
- `GET /api/transport/:id` - Get single transport item
- `POST /api/transport` - Create transport item (admin)
- `PUT /api/transport/:id` - Update transport item (admin)
- `DELETE /api/transport/:id` - Delete transport item (admin)

### Favorites
- `GET /api/favorites` - Get user favorites
- `POST /api/favorites` - Add to favorites
- `DELETE /api/favorites/:id` - Remove from favorites
- `DELETE /api/favorites/transport/:transportId` - Remove by transport ID
- `DELETE /api/favorites` - Clear all favorites
- `PUT /api/favorites/:id` - Update favorite notes

### User
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update profile
- `PUT /api/user/preferences` - Update preferences
- `PUT /api/user/password` - Change password
- `DELETE /api/user/account` - Deactivate account

### Health Check
- `GET /health` - Server health status

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, Express Rate Limit
- **Validation**: Express Validator
- **Password Hashing**: bcryptjs

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn package manager

## Installation & Setup

### 1. Clone and Install Dependencies

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install
```

### 2. Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your configurations
nano .env
```

**Required Environment Variables:**

```env
# Database
MONGODB_URI=mongodb://localhost:27017/gomate

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d

# Server
PORT=3000
NODE_ENV=development

# CORS
CLIENT_URL=http://localhost:8081
```

### 3. Database Setup

#### Option A: Local MongoDB

```bash
# Install MongoDB (Ubuntu/Debian)
sudo apt-get install mongodb

# Start MongoDB service
sudo systemctl start mongodb
sudo systemctl enable mongodb

# Verify installation
mongo --version
```

#### Option B: MongoDB Atlas (Cloud)

1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get connection string and update `MONGODB_URI` in `.env`
4. Whitelist your IP address

### 4. Seed Database with Sample Data

```bash
# Populate database with sample transport data
npm run seed
```

This will create:
- 8 sample transport items (buses, trains, metro, flights, destinations)
- Various routes and operators
- Realistic pricing and schedules

### 5. Start the Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

Server will start on: `http://localhost:3000`

## Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  avatar: String,
  isActive: Boolean,
  preferences: {
    notifications: Boolean,
    language: String,
    theme: String
  },
  timestamps: true
}
```

### Transport Model
```javascript
{
  name: String,
  type: String (enum: bus, train, metro, flight, destination),
  description: String,
  image: String,
  operator: String,
  route: { from: String, to: String },
  destination: String, // for destination type
  schedule: {
    departure: String,
    arrival: String,
    frequency: String,
    duration: String
  },
  pricing: {
    adult: Number,
    child: Number,
    currency: String
  },
  status: String,
  features: [String],
  contact: { phone, email, website },
  location: { coordinates, address, city, province },
  ratings: { average: Number, count: Number },
  timestamps: true
}
```

### Favorite Model
```javascript
{
  userId: ObjectId (ref: User),
  transportId: ObjectId (ref: Transport),
  notes: String,
  isActive: Boolean,
  timestamps: true
}
```

## API Usage Examples

### Authentication

```bash
# Register new user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123"
  }'
```

### Transport Search

```bash
# Get all transport items
curl http://localhost:3000/api/transport

# Search with filters
curl "http://localhost:3000/api/transport?type=bus&from=Colombo&to=Kandy&page=1&limit=5"

# Get single transport item
curl http://localhost:3000/api/transport/TRANSPORT_ID
```

### Favorites (Authenticated)

```bash
# Get user favorites
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3000/api/favorites

# Add to favorites
curl -X POST http://localhost:3000/api/favorites \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "transportId": "TRANSPORT_ID" }'
```

## Testing

### Health Check
```bash
curl http://localhost:3000/health
```

### API Documentation
Visit `http://localhost:3000` for API endpoint overview

## Security Features

- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - bcrypt with salt rounds
- **CORS Protection** - Configurable cross-origin requests
- **Rate Limiting** - Prevent abuse (100 req/15min per IP)
- **Helmet Security** - Security headers
- **Input Validation** - Comprehensive request validation
- **SQL Injection Prevention** - MongoDB ODM protection

## Deployment

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/gomate
JWT_SECRET=super-long-random-production-secret
PORT=3000
```

### Docker Deployment (Optional)

Create `Dockerfile`:
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t gomate-backend .
docker run -p 3000:3000 --env-file .env gomate-backend
```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**
   - Check if MongoDB service is running
   - Verify connection string in `.env`
   - For Atlas: check IP whitelist and credentials

2. **JWT Token Errors**
   - Ensure `JWT_SECRET` is set in `.env`
   - Check token format in Authorization header

3. **CORS Errors**
   - Update `CLIENT_URL` in `.env`
   - Check frontend URL matches backend CORS config

4. **Validation Errors**
   - Check request body format
   - Ensure required fields are provided

### Logs
```bash
# View application logs
npm run dev  # Development logs

# For production, consider using PM2 or similar
npm install -g pm2
pm2 start server.js --name "gomate-backend"
pm2 logs gomate-backend
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes and add tests
4. Submit a pull request

## License

MIT License - see LICENSE file for details

---

**Support**: For issues or questions, please create an issue in the repository.