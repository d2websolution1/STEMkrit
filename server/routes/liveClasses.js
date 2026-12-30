import express from 'express';
import LiveClass from '../models/LiveClass.js';
import Notification from '../models/Notification.js';
import { protect, teacherOrAdmin } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

function normalizeMeetLink(raw = '') {
  let link = String(raw).trim();
  if (!link) return { error: 'Meeting link is required.' };
  if (!/^https?:\/\//i.test(link)) {
    link = `https://${link}`;
  }
  try {
    const parsed = new URL(link);
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();

    if (host.includes('meet.google.com') && (path === '/new' || path === '/' || path === '')) {
      return {
        error:
          'Do not use meet.google.com/new — it creates a separate empty meeting for every student. Click "Create Google Meet" first, then paste the generated room URL (e.g. https://meet.google.com/abc-defg-hij), or use "Generate Instant Room".',
      };
    }

    return { link: parsed.toString() };
  } catch {
    return { error: 'Please enter a valid meeting URL (Google Meet, Zoom, or Jitsi).' };
  }
}

router.get('/', async (req, res) => {
  try {
    const { status, category } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (category && category !== 'All') filter.category = category;
    const classes = await LiveClass.find(filter)
      .populate('attendees', 'name email center')
      .sort({ scheduledAt: -1 });
    res.json(classes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, teacherOrAdmin, async (req, res) => {
  try {
    const { title, instructorName, meetLink, scheduledAt, durationMinutes } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: 'Class title is required.' });
    if (!instructorName?.trim()) return res.status(400).json({ message: 'Instructor name is required.' });

    const { link, error } = normalizeMeetLink(meetLink);
    if (error) return res.status(400).json({ message: error });

    const dateVal = scheduledAt ? new Date(scheduledAt) : new Date();
    if (Number.isNaN(dateVal.getTime())) {
      return res.status(400).json({ message: 'Please provide a valid date and time.' });
    }

    const liveClass = await LiveClass.create({
      ...req.body,
      title: title.trim(),
      instructorName: instructorName.trim(),
      meetLink: link,
      scheduledAt: dateVal,
      durationMinutes: Number(durationMinutes) || 60,
    });

    await Notification.create({
      roleScope: 'student',
      title: `Live Class Scheduled: ${liveClass.title}`,
      message: `${liveClass.instructorName} • ${dateVal.toLocaleString()} (${liveClass.durationMinutes} mins)`,
      type: 'live_class',
      link: `/student/classroom/${liveClass._id}`,
    });

    emitDataUpdate(req, 'live-classes');
    emitDataUpdate(req, 'notifications');
    res.status(201).json(liveClass);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', protect, teacherOrAdmin, async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.meetLink !== undefined) {
      const { link, error } = normalizeMeetLink(updates.meetLink);
      if (error) return res.status(400).json({ message: error });
      updates.meetLink = link;
    }
    if (updates.scheduledAt) {
      const d = new Date(updates.scheduledAt);
      if (Number.isNaN(d.getTime())) {
        return res.status(400).json({ message: 'Invalid schedule date/time.' });
      }
      updates.scheduledAt = d;
    }
    if (updates.durationMinutes !== undefined) {
      updates.durationMinutes = Number(updates.durationMinutes) || 60;
    }

    const liveClass = await LiveClass.findByIdAndUpdate(req.params.id, updates, { new: true }).populate(
      'attendees',
      'name email center'
    );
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

router.post('/:id/chat', protect, async (req, res) => {
  try {
    const text = String(req.body.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Message cannot be empty.' });
    const liveClass = await LiveClass.findById(req.params.id);
    if (!liveClass) return res.status(404).json({ message: 'Live class not found' });
    liveClass.chatMessages.push({
      userName: req.user.name,
      userRole: req.user.role,
      text,
      sentAt: new Date(),
    });
    await liveClass.save();
    emitDataUpdate(req, 'live-classes');
    res.status(201).json(liveClass.chatMessages);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', protect, teacherOrAdmin, async (req, res) => {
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
