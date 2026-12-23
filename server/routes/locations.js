import express from 'express';
import Location from '../models/Location.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const locations = await Location.find().sort({ createdAt: 1 });
    res.json(locations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const loc = await Location.create(req.body);
    emitDataUpdate(req, 'locations');
    res.status(201).json(loc);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const loc = await Location.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!loc) return res.status(404).json({ message: 'Location not found' });
    emitDataUpdate(req, 'locations');
    res.json(loc);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Location.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'locations');
    res.json({ message: 'Location deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
