import express from 'express';
import Vehicle from '../models/Vehicle.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all vehicles (supports query filters)
router.get('/', async (req, res) => {
  try {
    const { type, minPrice, maxPrice, available } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (available !== undefined) filter.available = available === 'true';
    if (minPrice || maxPrice) filter.price_per_day = {};
    if (minPrice) filter.price_per_day.$gte = Number(minPrice);
    if (maxPrice) filter.price_per_day.$lte = Number(maxPrice);

    const vehicles = await Vehicle.find(filter).lean();
    res.json(vehicles);
  } catch (err) {
    console.error('Vehicles fetch error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Get vehicle by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await Vehicle.findById(id).lean();
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    res.json(vehicle);
  } catch (err) {
    console.error('Vehicle fetch by id error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

export default router;