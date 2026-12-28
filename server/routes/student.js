import express from 'express';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Order from '../models/Order.js';
import Certificate from '../models/Certificate.js';
import { protect } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

router.get('/dashboard', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('enrolledCourses.course')
      .populate('wishlist')
      .populate('productWishlist');

    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    const certificates = await Certificate.find({ student: req.user._id }).sort({ issuedAt: -1 });

    const enrolled = user.enrolledCourses.filter((e) => e.course);
    const overallProgress = enrolled.length
      ? Math.round(enrolled.reduce((sum, e) => sum + (e.progress || 0), 0) / enrolled.length)
      : 0;

    res.json({
      user,
      enrolledCourses: enrolled,
      overallProgress,
      ordersCount: orders.length,
      certificatesCount: certificates.length,
      wishlistCount: (user.wishlist?.length || 0) + (user.productWishlist?.length || 0),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/progress', protect, async (req, res) => {
  try {
    const { courseId, lessonId } = req.body;
    const user = await User.findById(req.user._id);
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const enrollment = user.enrolledCourses.find((e) => e.course.toString() === courseId);
    if (!enrollment) {
      return res.status(403).json({ message: 'You are not enrolled in this course' });
    }

    if (!enrollment.completedLessons.includes(lessonId)) {
      enrollment.completedLessons.push(lessonId);
      user.xp = (user.xp || 0) + 25;
      const today = new Date().toDateString();
      const last = user.lastStudyDate ? new Date(user.lastStudyDate).toDateString() : '';
      if (last !== today) {
        user.streakDays = (user.streakDays || 0) + 1;
        user.lastStudyDate = new Date();
      }
      if (!user.badges.includes('First Lesson') && user.xp >= 25) {
        user.badges.push('First Lesson');
      }
      if (!user.badges.includes('Rising Coder') && user.xp >= 150) {
        user.badges.push('Rising Coder');
      }
    }

    const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);
    enrollment.progress = totalLessons > 0
      ? Math.min(100, Math.round((enrollment.completedLessons.length / totalLessons) * 100))
      : 100;

    await user.save();

    let certificate = null;
    if (enrollment.progress === 100) {
      if (!user.badges.includes('Course Finisher')) {
        user.badges.push('Course Finisher');
        user.xp = (user.xp || 0) + 100;
        await user.save();
      }
      certificate = await Certificate.findOne({ student: user._id, course: course._id });
      if (!certificate) {
        certificate = await Certificate.create({
          certificateId: `CERT-STM-${Date.now().toString().slice(-6)}`,
          student: user._id,
          studentName: user.name,
          course: course._id,
          courseTitle: course.title,
          grade: 'A+',
        });
      }
    }

    emitDataUpdate(req, 'student');
    if (certificate) emitDataUpdate(req, 'certificates');
    res.json({ enrollment, certificate });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/wishlist/:courseId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { courseId } = req.params;
    const idx = user.wishlist.findIndex((id) => id.toString() === courseId);
    if (idx > -1) {
      user.wishlist.splice(idx, 1);
    } else {
      user.wishlist.push(courseId);
    }
    await user.save();
    await user.populate('wishlist');
    emitDataUpdate(req, 'student');
    res.json({ wishlist: user.wishlist, saved: idx === -1 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/certificates', protect, async (req, res) => {
  try {
    const certificates = await Certificate.find({ student: req.user._id }).sort({ issuedAt: -1 });
    res.json(certificates);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, center, bio } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, center, bio },
      { new: true }
    ).select('-password');
    emitDataUpdate(req, 'users');
    res.json({ user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
