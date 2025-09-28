import express from 'express';
import Feedback from '../models/Feedback.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Submit feedback (public)
router.post('/', async (req, res) => {
  try {
    const { name, email, message, rating } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });
    const fb = await Feedback.create({ name, email, message, rating });
    res.status(201).json({ success: true, feedback: fb });
  } catch (err) {
    console.error('Feedback submit error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// List feedback (admin only)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const items = await Feedback.find().sort({ createdAt: -1 }).lean();
    res.json(items);
  } catch (err) {
    console.error('Feedback list error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
