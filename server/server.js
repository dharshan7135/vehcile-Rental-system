import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './database.js';
import { connectMongo } from './mongo.js';
import authRoutes from './routes/auth.js';
import vehicleRoutes from './routes/vehicles.js';
import bookingRoutes from './routes/bookings.js';
import feedbackRoutes from './routes/feedback.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
// If MONGODB_URI is provided, prefer connecting to MongoDB (Mongoose)
if (process.env.MONGODB_URI) {
  connectMongo().then(() => {
    console.log('MongoDB connected (MONGODB_URI present)');
  }).catch(err => {
    console.error('MongoDB connection failed:', err);
  });
} else {
  // Fallback to SQLite initialization
  initDatabase().then(() => {
    console.log('SQLite database initialized successfully');
  }).catch(err => {
    console.error('SQLite database initialization failed:', err);
  });
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/feedback', feedbackRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'Vehicle Rental API is running!' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});