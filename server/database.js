import 'dotenv/config';
import sqlite3 from 'sqlite3';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, 'rental_system.db');

const useMongo = !!process.env.MONGODB_URI;

// Exported bindings (live) so other modules can import them regardless of backend choice
export let initDatabase = () => Promise.resolve();
let db = null;
export default db;

if (useMongo) {
  console.log('MONGODB_URI present; skipping SQLite initialization');
} else {
  // Ensure the database file exists (create if missing) and that the path is writable.
  try {
    // Open (or create) the database file with append flag to ensure it can be created by this process.
    fs.openSync(dbPath, 'a');
  } catch (err) {
    console.error('Failed to create/open database file path:', dbPath, err);
  }

  db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
    if (err) {
      console.error('Error opening SQLite database at', dbPath, err);
    } else {
      console.log('Opened SQLite database at', dbPath);
    }
  });

  // Initialize database tables
  initDatabase = () => {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        // Users table
        db.run(`
          CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            phone TEXT,
            role TEXT DEFAULT 'customer',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        // Vehicles table
        db.run(`
          CREATE TABLE IF NOT EXISTS vehicles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            make TEXT NOT NULL,
            model TEXT NOT NULL,
            year INTEGER NOT NULL,
            type TEXT NOT NULL,
            fuel_type TEXT NOT NULL,
            transmission TEXT NOT NULL,
            seats INTEGER NOT NULL,
            price_per_day DECIMAL(10,2) NOT NULL,
            image_url TEXT,
            features TEXT,
            available BOOLEAN DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        // Bookings table
        db.run(`
          CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            vehicle_id INTEGER NOT NULL,
            start_date DATE NOT NULL,
            end_date DATE NOT NULL,
            total_amount DECIMAL(10,2) NOT NULL,
            status TEXT DEFAULT 'pending',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id),
            FOREIGN KEY (vehicle_id) REFERENCES vehicles (id)
          )
        `);

        // Payments table
        db.run(`
          CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            booking_id INTEGER NOT NULL,
            amount DECIMAL(10,2) NOT NULL,
            payment_method TEXT NOT NULL,
            payment_status TEXT DEFAULT 'pending',
            transaction_id TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (booking_id) REFERENCES bookings (id)
          )
        `, (err) => {
          if (err) reject(err);
          else resolve();
        });

        // Insert sample data
        const sampleVehicles = [
          {
            make: 'Toyota',
            model: 'Camry',
            year: 2023,
            type: 'Sedan',
            fuel_type: 'Gasoline',
            transmission: 'Automatic',
            seats: 5,
            price_per_day: 45.00,
            image_url: 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg',
            features: JSON.stringify(['Air Conditioning', 'Bluetooth', 'GPS Navigation', 'Backup Camera'])
          },
          {
            make: 'Honda',
            model: 'CR-V',
            year: 2023,
            type: 'SUV',
            fuel_type: 'Gasoline',
            transmission: 'Automatic',
            seats: 5,
            price_per_day: 55.00,
            image_url: 'https://images.pexels.com/photos/3802508/pexels-photo-3802508.jpeg',
            features: JSON.stringify(['Air Conditioning', 'AWD', 'Bluetooth', 'GPS Navigation', 'Sunroof'])
          },
          {
            make: 'BMW',
            model: 'X3',
            year: 2023,
            type: 'Luxury SUV',
            fuel_type: 'Gasoline',
            transmission: 'Automatic',
            seats: 5,
            price_per_day: 85.00,
            image_url: 'https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg',
            features: JSON.stringify(['Leather Seats', 'Premium Sound', 'GPS Navigation', 'Heated Seats', 'AWD'])
          },
          {
            make: 'Ford',
            model: 'Mustang',
            year: 2023,
            type: 'Sports Car',
            fuel_type: 'Gasoline',
            transmission: 'Manual',
            seats: 4,
            price_per_day: 75.00,
            image_url: 'https://images.pexels.com/photos/544542/pexels-photo-544542.jpeg',
            features: JSON.stringify(['Sport Mode', 'Premium Sound', 'Performance Tires', 'Racing Seats'])
          }
        ];

        const stmt = db.prepare(`
          INSERT OR IGNORE INTO vehicles (make, model, year, type, fuel_type, transmission, seats, price_per_day, image_url, features)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        sampleVehicles.forEach(vehicle => {
          stmt.run(
            vehicle.make, vehicle.model, vehicle.year, vehicle.type,
            vehicle.fuel_type, vehicle.transmission, vehicle.seats,
            vehicle.price_per_day, vehicle.image_url, vehicle.features
          );
        });

        stmt.finalize();

        // Seed demo users (admin and regular user) so Login demo credentials work
        try {
          const demoUsers = [
            { name: 'Admin', email: 'admin@demo.com', password: bcrypt.hashSync('admin123', 10), phone: '', role: 'admin' },
            { name: 'User', email: 'user@demo.com', password: bcrypt.hashSync('user123', 10), phone: '', role: 'customer' }
          ];

          const userStmt = db.prepare(
            `INSERT OR IGNORE INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)`
          );

          demoUsers.forEach(u => {
            userStmt.run(u.name, u.email, u.password, u.phone, u.role);
          });

          userStmt.finalize();
        } catch (err) {
          console.error('Failed to seed demo users:', err);
        }
      });
    });
  };
}