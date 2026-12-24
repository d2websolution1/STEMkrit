import express from 'express';
import LiveClass from '../models/LiveClass.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { status, category } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (category && category !== 'All') filter.category = category;
    const classes = await LiveClass.find(filter).sort({ scheduledAt: 1 });
    res.json(classes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const liveClass = await LiveClass.create(req.body);
    emitDataUpdate(req, 'live-classes');
    res.status(201).json(liveClass);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const liveClass = await LiveClass.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!liveClass) return res.status(404).json({ message: 'Live class not found' });
    emitDataUpdate(req, 'live-classes');
    res.json(liveClass);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/:id/join', protect, async (req, res) => {
  try {
    const liveClass = await LiveClass.findById(req.params.id);
    if (!liveClass) return res.status(404).json({ message: 'Live class not found' });
    if (!liveClass.attendees.some((id) => id.toString() === req.user._id.toString())) {
      liveClass.attendees.push(req.user._id);
      await liveClass.save();
      emitDataUpdate(req, 'live-classes');
    }
    res.json({ meetLink: liveClass.meetLink, attendeesCount: liveClass.attendees.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const deleted = await LiveClass.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Live class not found' });
    emitDataUpdate(req, 'live-classes');
    res.json({ message: 'Live class deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
