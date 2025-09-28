import 'dotenv/config';
import mongoose from '../mongo.js';
import User from '../models/User.js';
import Vehicle from '../models/Vehicle.js';
import bcrypt from 'bcryptjs';

const run = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI not set in .env');
    await mongoose.connect(uri);

    // Clear existing data (optional)
    await User.deleteMany({});
    await Vehicle.deleteMany({});

    const users = [
      { name: 'Admin', email: 'admin@demo.com', password: await bcrypt.hash('admin123', 10), role: 'admin' },
      { name: 'User', email: 'user@demo.com', password: await bcrypt.hash('user123', 10), role: 'customer' }
    ];

    await User.insertMany(users);

    const vehicles = [
      { make: 'Toyota', model: 'Camry', year: 2023, type: 'Sedan', fuel_type: 'Gasoline', transmission: 'Automatic', seats: 5, price_per_day: 45, image_url: '', features: ['AC','Bluetooth'], available: true },
      { make: 'Honda', model: 'CR-V', year: 2023, type: 'SUV', fuel_type: 'Gasoline', transmission: 'Automatic', seats: 5, price_per_day: 55, image_url: '', features: ['AWD','Sunroof'], available: true }
    ];

    await Vehicle.insertMany(vehicles);

    console.log('MongoDB seed completed');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
};

run();
