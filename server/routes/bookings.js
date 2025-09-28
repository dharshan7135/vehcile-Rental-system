import express from 'express';
import db from '../database.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import Booking from '../models/Booking.js';
import Vehicle from '../models/Vehicle.js';
import User from '../models/User.js';

const router = express.Router();

const usingMongo = !!process.env.MONGODB_URI;

// Create booking
router.post('/', authenticateToken, async (req, res) => {
  const { vehicle_id, start_date, end_date, notes } = req.body;
  const user_id = req.user.id;

  if (usingMongo) {
    try {
      // Check vehicle availability
      const vehicle = await Vehicle.findById(vehicle_id);
      if (!vehicle || vehicle.available === false) {
        return res.status(400).json({ error: 'Vehicle not available' });
      }

      // Check conflicts
      const s = new Date(start_date);
      const e = new Date(end_date);
      const conflicts = await Booking.countDocuments({
        vehicle: vehicle._id,
        status: { $in: ['confirmed', 'pending'] },
        $or: [
          { start_date: { $lte: s }, end_date: { $gte: s } },
          { start_date: { $lte: e }, end_date: { $gte: e } },
          { start_date: { $gte: s }, end_date: { $lte: e } }
        ]
      });

      if (conflicts > 0) return res.status(400).json({ error: 'Vehicle not available for selected dates' });

      const days = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
      const total_amount = days * (vehicle.price_per_day || 0);

      const booking = await Booking.create({
        user: user_id,
        vehicle: vehicle._id,
        start_date: s,
        end_date: e,
        total_amount,
        days,
        notes
      });

      return res.status(201).json({ id: booking._id, message: 'Booking created successfully', total_amount, days });
    } catch (err) {
      console.error('Mongo booking error:', err);
      return res.status(500).json({ error: 'Failed to create booking' });
    }
  }

  // Fallback to SQLite (legacy)
  const { vehicle_id: vid, start_date: sd, end_date: ed } = req.body;
  // First check vehicle availability
  db.get('SELECT price_per_day FROM vehicles WHERE id = ? AND available = 1', [vid], (err, vehicle) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!vehicle) {
      return res.status(400).json({ error: 'Vehicle not available' });
    }

    // Check for conflicting bookings
    const conflictQuery = `
      SELECT COUNT(*) as conflicts 
      FROM bookings 
      WHERE vehicle_id = ? 
      AND status IN ('confirmed', 'pending')
      AND (
        (start_date <= ? AND end_date >= ?) OR
        (start_date <= ? AND end_date >= ?) OR
        (start_date >= ? AND end_date <= ?)
      )
    `;

    db.get(conflictQuery, [vid, sd, sd, ed, ed, sd, ed], (err, result) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (result.conflicts > 0) {
        return res.status(400).json({ error: 'Vehicle not available for selected dates' });
      }

      // Calculate total amount
      const days = Math.ceil((new Date(ed) - new Date(sd)) / (1000 * 60 * 60 * 24));
      const total_amount = days * vehicle.price_per_day;

      // Create booking
      db.run(
        'INSERT INTO bookings (user_id, vehicle_id, start_date, end_date, total_amount) VALUES (?, ?, ?, ?, ?)',
        [user_id, vid, sd, ed, total_amount],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Failed to create booking' });
          }

          res.status(201).json({
            id: this.lastID,
            message: 'Booking created successfully',
            total_amount,
            days
          });
        }
      );
    });
  });
});

// Get user bookings
router.get('/my-bookings', authenticateToken, async (req, res) => {
  const user_id = req.user.id;

  if (usingMongo) {
    try {
      const bookings = await Booking.find({ user: user_id }).populate('vehicle').sort({ createdAt: -1 });
      // map to client-friendly shape
      const mapped = bookings.map(b => ({
        id: b._id,
        start_date: b.start_date,
        end_date: b.end_date,
        total_amount: b.total_amount,
        days: b.days,
        status: b.status,
        make: b.vehicle?.make,
        model: b.vehicle?.model,
        year: b.vehicle?.year,
        image_url: b.vehicle?.image_url,
        type: b.vehicle?.type
      }));
      return res.json(mapped);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      return res.status(500).json({ error: 'Database error' });
    }
  }

  const query = `
    SELECT b.*, v.make, v.model, v.year, v.image_url, v.type
    FROM bookings b
    JOIN vehicles v ON b.vehicle_id = v.id
    WHERE b.user_id = ?
    ORDER BY b.created_at DESC
  `;

  db.all(query, [user_id], (err, bookings) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.json(bookings);
  });
});

// Get all bookings (Admin only)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  if (usingMongo) {
    try {
      const bookings = await Booking.find().populate('vehicle user').sort({ createdAt: -1 });
      const mapped = bookings.map(b => ({
        id: b._id,
        start_date: b.start_date,
        end_date: b.end_date,
        total_amount: b.total_amount,
        days: b.days,
        status: b.status,
        make: b.vehicle?.make,
        model: b.vehicle?.model,
        year: b.vehicle?.year,
        type: b.vehicle?.type,
        user_name: b.user?.name,
        user_email: b.user?.email
      }));
      return res.json(mapped);
    } catch (err) {
      console.error('Error fetching bookings admin:', err);
      return res.status(500).json({ error: 'Database error' });
    }
  }

  const query = `
    SELECT b.*, v.make, v.model, v.year, v.type, u.name, u.email
    FROM bookings b
    JOIN vehicles v ON b.vehicle_id = v.id
    JOIN users u ON b.user_id = u.id
    ORDER BY b.created_at DESC
  `;

  db.all(query, [], (err, bookings) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.json(bookings);
  });
});

export default router;