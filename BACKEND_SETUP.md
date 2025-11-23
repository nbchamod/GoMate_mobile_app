# 🚀 GoMate - Quick Start Guide

## Complete Setup Instructions for Backend & Database

### Prerequisites
- Node.js (v16+) 
- MongoDB (local or Atlas)
- Git

---

## 📁 Project Structure
```
GoMate/
├── app/                    # Mobile app (React Native/Expo)
├── backend/               # Backend API (Node.js/Express)
│   ├── models/           # Database models
│   ├── routes/           # API routes  
│   ├── middleware/       # Auth, validation, error handling
│   ├── scripts/          # Database seeding
│   ├── .env             # Environment configuration
│   ├── server.js        # Main server file
│   └── package.json     # Dependencies
└── README.md
```

---

## 🛠️ Backend Setup

### Step 1: Install Dependencies
```powershell
# Navigate to backend directory
cd backend

# Install all dependencies
npm install
```

### Step 2: Database Setup

#### Option A: Local MongoDB
```powershell
# Download & Install MongoDB Community Edition
# Windows: https://www.mongodb.com/try/download/community

# Start MongoDB service
net start MongoDB

# Verify MongoDB is running
mongo --eval "db.version()"
```

#### Option B: MongoDB Atlas (Cloud - Recommended)
1. Visit [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create free account
3. Create new cluster
4. Get connection string (e.g., `mongodb+srv://user:pass@cluster.mongodb.net/gomate`)
5. Whitelist your IP address

### Step 3: Environment Configuration
```powershell
# Copy environment template
copy .env.example .env

# Edit .env file (update MongoDB URI and JWT secret)
notepad .env
```

**Required .env Settings:**
```env
MONGODB_URI=mongodb://localhost:27017/gomate
JWT_SECRET=your-super-secret-jwt-key-make-it-long
JWT_EXPIRE=7d
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:8081
```

### Step 4: Seed Database
```powershell
# Populate database with sample data
npm run seed
```

### Step 5: Start Backend Server
```powershell
# Start in development mode (auto-restart on changes)
npm run dev

# OR start in production mode
npm start
```

**✅ Backend Running:** `http://localhost:3000`

---

## 🧪 Test Backend API

### Health Check
```powershell
curl http://localhost:3000/health
```

### Register Test User
```powershell
curl -X POST http://localhost:3000/api/auth/register `
-H "Content-Type: application/json" `
-d '{
  "name": "Test User",
  "email": "test@example.com", 
  "password": "Test123456"
}'
```

### Login & Get Token
```powershell
curl -X POST http://localhost:3000/api/auth/login `
-H "Content-Type: application/json" `
-d '{
  "email": "test@example.com",
  "password": "Test123456"
}'
```

### Get Transport Data
```powershell
curl http://localhost:3000/api/transport
```

---

## 📱 Mobile App Setup

### Update API Configuration
The mobile app is already configured to use `http://localhost:3000/api` in development mode.

### Start Mobile App
```powershell
# Navigate to mobile app directory  
cd ..

# Install dependencies (if not done)
npm install

# Start Expo development server
npx expo start
```

---

## 🔧 Common Issues & Solutions

### MongoDB Connection Failed
```powershell
# Check MongoDB service status
sc query MongoDB

# Start MongoDB if stopped
net start MongoDB

# For Atlas: verify connection string and IP whitelist
```

### Port 3000 Already in Use
```powershell
# Check what's using port 3000
netstat -ano | findstr :3000

# Kill process (replace PID)
taskkill /PID <PID> /F

# Or change port in .env file
```

### JWT Token Issues
- Ensure `JWT_SECRET` is set in `.env`
- Use format: `Authorization: Bearer <token>`

### CORS Errors
- Update `CLIENT_URL` in backend `.env`
- Ensure mobile app URL matches

---

## 📊 Database Schema

### Users Collection
- Authentication & profiles
- Preferences & settings
- Password hashing with bcrypt

### Transports Collection  
- 8 sample items (buses, trains, metro, flights, destinations)
- Routes: Colombo-Kandy, Fort-Ella, etc.
- Realistic pricing & schedules

### Favorites Collection
- User-specific favorites
- Links to transport items
- Notes & timestamps

---

## 🛡️ Security Features

- JWT token authentication
- Password hashing (bcrypt)
- Rate limiting (100 req/15min)
- CORS protection
- Input validation
- Helmet security headers

---

## 🚀 Quick Commands Reference

```powershell
# Backend
cd backend
npm install          # Install dependencies
npm run seed         # Seed database
npm run dev          # Start development server
npm start           # Start production server

# Mobile App  
cd ..
npm install          # Install dependencies
npx expo start       # Start Expo dev server

# Database
net start MongoDB    # Start MongoDB (Windows)
mongo               # Connect to MongoDB shell
```

---

## 📋 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/transport` | Get transport items |
| GET | `/api/transport/:id` | Get transport details |
| GET | `/api/favorites` | Get user favorites |
| POST | `/api/favorites` | Add to favorites |
| DELETE | `/api/favorites/:id` | Remove favorite |
| GET | `/health` | Server health check |

---

## 🆘 Getting Help

1. **Server not starting?** Check `.env` configuration
2. **Database errors?** Verify MongoDB connection
3. **API errors?** Check server logs with `npm run dev`
4. **Mobile app issues?** Ensure backend is running first

**Backend URL:** `http://localhost:3000`  
**Health Check:** `http://localhost:3000/health`  
**API Docs:** `http://localhost:3000` (root endpoint)

---

**🎉 Success!** Your GoMate backend should now be running with a populated database ready for the mobile app!