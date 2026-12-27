import express from 'express';
import Review from '../models/Review.js';
import Discussion from '../models/Discussion.js';
import Testimonial from '../models/Testimonial.js';
import Course from '../models/Course.js';
import Product from '../models/Product.js';
import LiveClass from '../models/LiveClass.js';
import TestSeries from '../models/TestSeries.js';
import Certificate from '../models/Certificate.js';
import { protect } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

// Global Coursera-style live search across Courses, Store, Live Classes & Test Series
router.get('/public/search', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) {
      return res.json({ courses: [], products: [], liveClasses: [], testSeries: [] });
    }
    const rx = { $regex: q, $options: 'i' };
    const [courses, products, liveClasses, testSeries] = await Promise.all([
      Course.find({ $or: [{ title: rx }, { category: rx }, { subtitle: rx }] })
        .select('title slug category price rating thumbnail')
        .limit(4),
      Product.find({ $or: [{ name: rx }, { category: rx }] })
        .select('name category price image sku')
        .limit(4),
      LiveClass.find({ $or: [{ title: rx }, { category: rx }, { instructorName: rx }] })
        .select('title category status instructorName meetLink')
        .limit(3),
      TestSeries.find({ $or: [{ title: rx }, { category: rx }] })
        .select('title category difficulty price')
        .limit(3),
    ]);
    res.json({ courses, products, liveClasses, testSeries });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Public Testimonials from MongoDB Atlas
router.get('/public/testimonials', async (req, res) => {
  try {
    const list = await Testimonial.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Public Coursera-style Certificate Verification
router.get('/public/verify/:certificateId', async (req, res) => {
  try {
    const cert = await Certificate.findOne({
      certificateId: req.params.certificateId.trim().toUpperCase(),
    });
    if (!cert) {
      return res.status(404).json({ valid: false, message: 'Certificate ID not found in STEMkrit records.' });
    }
    res.json({ valid: true, certificate: cert });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Course Reviews
router.get('/courses/:courseId/reviews', async (req, res) => {
  try {
    const reviews = await Review.find({ course: req.params.courseId }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/courses/:courseId/reviews', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const review = await Review.create({
      course: req.params.courseId,
      user: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      comment,
    });

    const agg = await Review.aggregate([
      { $match: { course: review.course } },
      { $group: { _id: '$course', avg: { $avg: '$rating' } } },
    ]);
    if (agg[0]?.avg) {
      await Course.findByIdAndUpdate(req.params.courseId, { rating: Number(agg[0].avg.toFixed(1)) });
    }
    emitDataUpdate(req, 'courses');
    emitDataUpdate(req, 'reviews');
    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Course Q&A Discussions
router.get('/courses/:courseId/discussions', async (req, res) => {
  try {
    const discussions = await Discussion.find({ course: req.params.courseId }).sort({ createdAt: -1 });
    res.json(discussions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/courses/:courseId/discussions', protect, async (req, res) => {
  try {
    const discussion = await Discussion.create({
      course: req.params.courseId,
      user: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      question: req.body.question,
      replies: [],
    });
    emitDataUpdate(req, 'discussions');
    res.status(201).json(discussion);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/discussions/:id/reply', protect, async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) return res.status(404).json({ message: 'Discussion not found' });
    discussion.replies.push({
      userName: req.user.name,
      userRole: req.user.role,
      text: req.body.text,
    });
    await discussion.save();
    emitDataUpdate(req, 'discussions');
    res.status(201).json(discussion);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
