import express from 'express';
import Event from '../models/Event.js';
import BlogPost from '../models/BlogPost.js';
import Career from '../models/Career.js';
import GalleryItem from '../models/GalleryItem.js';
import ProjectShowcase from '../models/ProjectShowcase.js';
import Coupon from '../models/Coupon.js';
import SiteSettings from '../models/SiteSettings.js';
import ActivityLog from '../models/ActivityLog.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';
import { logActivity } from '../middleware/security.js';

const router = express.Router();

// --- MENTORS (Public instructor directory) ---
router.get('/mentors', async (req, res) => {
  try {
    const mentors = await User.find({ role: 'instructor' })
      .select('name email center specialty bio avatar createdAt')
      .sort({ createdAt: 1 });
    res.json(mentors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- EVENTS & WORKSHOPS ---
router.get('/events', async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'All' ? { status } : {};
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/events', protect, adminOnly, async (req, res) => {
  try {
    const ev = await Event.create(req.body);
    await Notification.create({
      roleScope: 'all',
      title: `New ${ev.type}: ${ev.title}`,
      message: `${ev.center} Center • ${new Date(ev.date).toLocaleDateString()} (${ev.timeLabel})`,
      type: 'event',
      link: '/events',
    });
    await logActivity(req, 'CREATE', 'Event', ev.title);
    emitDataUpdate(req, 'events');
    emitDataUpdate(req, 'notifications');
    res.status(201).json(ev);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/events/:id', protect, adminOnly, async (req, res) => {
  try {
    const ev = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!ev) return res.status(404).json({ message: 'Event not found' });
    emitDataUpdate(req, 'events');
    res.json(ev);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/events/:id/register', async (req, res) => {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) return res.status(404).json({ message: 'Event not found' });
    const { name, email, phone, center } = req.body;
    if (!name || !email) return res.status(400).json({ message: 'Name and email are required.' });
    if (ev.registrations.some((r) => r.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ message: 'Already registered with this email.' });
    }
    ev.registrations.push({ name, email: email.toLowerCase(), phone: phone || '', center: center || ev.center });
    await ev.save();
    emitDataUpdate(req, 'events');
    res.status(201).json({ message: 'Registered for event!', registrationsCount: ev.registrations.length });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/events/:id', protect, adminOnly, async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    await logActivity(req, 'DELETE', 'Event', req.params.id);
    emitDataUpdate(req, 'events');
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- BLOG & NEWS ---
router.get('/blogs', async (req, res) => {
  try {
    const { publishedOnly } = req.query;
    const filter = publishedOnly === 'true' ? { isPublished: true } : {};
    const posts = await BlogPost.find(filter).sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/blogs/:slug', async (req, res) => {
  try {
    const post = await BlogPost.findOneAndUpdate(
      { slug: req.params.slug },
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!post) return res.status(404).json({ message: 'Article not found' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/blogs', protect, adminOnly, async (req, res) => {
  try {
    const slug =
      req.body.slug ||
      `${req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const post = await BlogPost.create({ ...req.body, slug });
    await logActivity(req, 'CREATE', 'BlogPost', post.title);
    emitDataUpdate(req, 'blogs');
    res.status(201).json(post);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/blogs/:id', protect, adminOnly, async (req, res) => {
  try {
    await BlogPost.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'blogs');
    res.json({ message: 'Blog deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- CAREERS & JOB APPLICATIONS ---
router.get('/careers', async (req, res) => {
  try {
    const jobs = await Career.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/careers', protect, adminOnly, async (req, res) => {
  try {
    const job = await Career.create(req.body);
    await logActivity(req, 'CREATE', 'Career', job.title);
    emitDataUpdate(req, 'careers');
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/careers/:id/apply', async (req, res) => {
  try {
    const job = await Career.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job posting not found' });
    job.applications.push(req.body);
    await job.save();
    emitDataUpdate(req, 'careers');
    res.status(201).json({ message: 'Application submitted successfully!' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/careers/:id', protect, adminOnly, async (req, res) => {
  try {
    await Career.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'careers');
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- GALLERY ---
router.get('/gallery', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category && category !== 'All' ? { category } : {};
    const items = await GalleryItem.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/gallery', protect, adminOnly, async (req, res) => {
  try {
    const item = await GalleryItem.create(req.body);
    emitDataUpdate(req, 'gallery');
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/gallery/:id', protect, adminOnly, async (req, res) => {
  try {
    await GalleryItem.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'gallery');
    res.json({ message: 'Gallery item removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- STUDENT PROJECT SHOWCASE ---
router.get('/projects', async (req, res) => {
  try {
    const { approvedOnly } = req.query;
    const filter = approvedOnly === 'true' ? { status: 'approved' } : {};
    const projects = await ProjectShowcase.find(filter).sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/projects', protect, async (req, res) => {
  try {
    const project = await ProjectShowcase.create({
      ...req.body,
      student: req.user._id,
      studentName: req.user.name,
      center: req.body.center || req.user.center || 'Noida',
      status: req.user.role === 'admin' ? 'approved' : 'pending',
    });
    emitDataUpdate(req, 'projects');
    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/projects/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const project = await ProjectShowcase.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    await logActivity(req, 'UPDATE', 'ProjectShowcase', `${project?.title} -> ${req.body.status}`);
    emitDataUpdate(req, 'projects');
    res.json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/projects/:id/like', async (req, res) => {
  try {
    const project = await ProjectShowcase.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    );
    emitDataUpdate(req, 'projects');
    res.json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/projects/:id', protect, adminOnly, async (req, res) => {
  try {
    await ProjectShowcase.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'projects');
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- DISCOUNT COUPONS ---
router.get('/coupons', async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/coupons/validate', async (req, res) => {
  try {
    const { code, amount = 0 } = req.body;
    const coupon = await Coupon.findOne({ code: String(code || '').trim().toUpperCase(), isActive: true });
    if (!coupon) return res.status(404).json({ message: 'Invalid or expired coupon code.' });
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return res.status(400).json({ message: 'This coupon has expired.' });
    }
    if (amount < coupon.minAmount) {
      return res.status(400).json({ message: `Minimum order ₹${coupon.minAmount} required for this coupon.` });
    }
    const rawDiscount = Math.round((Number(amount) * coupon.discountPercent) / 100);
    const discountAmount = Math.min(rawDiscount, coupon.maxDiscount || rawDiscount);
    res.json({ valid: true, coupon, discountAmount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/coupons', protect, adminOnly, async (req, res) => {
  try {
    const coupon = await Coupon.create({
      ...req.body,
      code: String(req.body.code).trim().toUpperCase(),
    });
    await logActivity(req, 'CREATE', 'Coupon', coupon.code);
    emitDataUpdate(req, 'coupons');
    res.status(201).json(coupon);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/coupons/:id', protect, adminOnly, async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'coupons');
    res.json({ message: 'Coupon deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- DYNAMIC WEBSITE SETTINGS ---
router.get('/settings', async (req, res) => {
  try {
    let settings = await SiteSettings.findOne({ key: 'default' });
    if (!settings) {
      settings = await SiteSettings.create({ key: 'default' });
    }
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/settings', protect, adminOnly, async (req, res) => {
  try {
    const settings = await SiteSettings.findOneAndUpdate(
      { key: 'default' },
      { ...req.body, key: 'default' },
      { new: true, upsert: true }
    );
    await logActivity(req, 'UPDATE', 'SiteSettings', 'Updated homepage & SEO settings');
    emitDataUpdate(req, 'settings');
    res.json(settings);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// --- ADMIN ACTIVITY LOGS ---
router.get('/activity-logs', protect, adminOnly, async (req, res) => {
  try {
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(50);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
