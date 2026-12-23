import express from 'express';
import Enquiry from '../models/Enquiry.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const enquiry = await Enquiry.create(req.body);
    emitDataUpdate(req, 'enquiries');
    res.status(201).json(enquiry);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get('/my', protect, async (req, res) => {
  try {
    const tickets = await Enquiry.find({
      $or: [{ user: req.user._id }, { email: req.user.email }],
    }).sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });
    res.json(enquiries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/resolve', protect, adminOnly, async (req, res) => {
  try {
    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved' },
      { new: true }
    );
    emitDataUpdate(req, 'enquiries');
    res.json(enquiry);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
