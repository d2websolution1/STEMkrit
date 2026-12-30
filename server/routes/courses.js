import express from 'express';
import Course from '../models/Course.js';
import { protect, teacherOrAdmin } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { category, search, featured } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (featured === 'true') filter.isFeatured = true;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { subtitle: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }
    const courses = await Course.find(filter).sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:idOrSlug', async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
    const course = isObjectId
      ? await Course.findById(idOrSlug)
      : await Course.findOne({ slug: idOrSlug });
    if (!course) return res.status(404).json({ message: 'Course not found' });
    emitDataUpdate(req, 'courses');
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, teacherOrAdmin, async (req, res) => {
  try {
    const slug =
      req.body.slug ||
      `${req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const course = await Course.create({ ...req.body, slug });
    emitDataUpdate(req, 'courses');
    res.status(201).json(course);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', protect, teacherOrAdmin, async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!course) return res.status(404).json({ message: 'Course not found' });
    emitDataUpdate(req, 'courses');
    res.json(course);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/:id/lectures', protect, teacherOrAdmin, async (req, res) => {
  try {
    const { moduleTitle, title, duration, videoUrl, description, isFreePreview } = req.body;
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    let mod = course.modules.find((m) => m.title === (moduleTitle || 'Course Curriculum'));
    if (!mod) {
      course.modules.push({ title: moduleTitle || 'Course Curriculum', lessons: [] });
      mod = course.modules[course.modules.length - 1];
    }
    mod.lessons.push({
      title,
      duration: duration || '12:30',
      videoUrl: videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      description: description || '',
      isFreePreview: Boolean(isFreePreview),
    });
    await course.save();
    emitDataUpdate(req, 'courses');
    res.status(201).json(course);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', protect, teacherOrAdmin, async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    emitDataUpdate(req, 'courses');
    res.json({ message: 'Course deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
