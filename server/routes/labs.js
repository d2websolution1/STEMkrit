import express from 'express';
import Lab from '../models/Lab.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const labs = await Lab.find().sort({ createdAt: 1 });
    res.json(labs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const lab = await Lab.create(req.body);
    emitDataUpdate(req, 'labs');
    res.status(201).json(lab);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const lab = await Lab.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!lab) return res.status(404).json({ message: 'Lab not found' });
    emitDataUpdate(req, 'labs');
    res.json(lab);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Lab.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'labs');
    res.json({ message: 'Lab deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
