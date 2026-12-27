import express from 'express';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Certificate from '../models/Certificate.js';
import Enquiry from '../models/Enquiry.js';
import Location from '../models/Location.js';
import Lab from '../models/Lab.js';
import LiveClass from '../models/LiveClass.js';
import TestSeries from '../models/TestSeries.js';
import QuestionPaper from '../models/QuestionPaper.js';
import ExamAttempt from '../models/ExamAttempt.js';
import Admission from '../models/Admission.js';
import FeePayment from '../models/FeePayment.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/analytics', async (req, res) => {
  try {
    const [
      studentsCount,
      instructorsCount,
      coursesCount,
      productsCount,
      orders,
      topCourses,
      enquiriesCount,
      certsCount,
      locationsCount,
      labsCount,
      liveClassesCount,
      testSeriesCount,
      questionPapersCount,
      examAttemptsCount,
      admissionsCount,
      feePayments,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'instructor' }),
      Course.countDocuments(),
      Product.countDocuments(),
      Order.find().sort({ createdAt: -1 }),
      Course.find().sort({ enrollmentsCount: -1 }).limit(4),
      Enquiry.countDocuments(),
      Certificate.countDocuments(),
      Location.countDocuments(),
      Lab.countDocuments(),
      LiveClass.countDocuments(),
      TestSeries.countDocuments(),
      QuestionPaper.countDocuments(),
      ExamAttempt.countDocuments(),
      Admission.countDocuments(),
      FeePayment.find().select('amount'),
    ]);

    const totalFeeCollected = feePayments.reduce((s, p) => s + (p.amount || 0), 0);

    const totalRevenue = orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    // Group real orders into 4 weekly/recent buckets for Sales Overview chart
    const now = Date.now();
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    const buckets = [0, 0, 0, 0];
    for (const order of orders) {
      const age = now - new Date(order.createdAt).getTime();
      const idx = Math.min(3, Math.max(0, 3 - Math.floor(age / weekMs)));
      buckets[idx] += order.totalAmount || 0;
    }

    const salesOverview = buckets.map((val, idx) => ({
      label: `Week ${idx + 1}`,
      thisMonth: val,
    }));

    res.json({
      kpis: {
        totalStudents: studentsCount,
        instructorsCount,
        totalCourses: coursesCount,
        totalOrders: orders.length,
        totalRevenue,
        productsCount,
        enquiriesCount,
        certificatesCount: certsCount,
        locationsCount,
        labsCount,
        liveClassesCount,
        testSeriesCount,
        questionPapersCount,
        examAttemptsCount,
        admissionsCount,
        totalFeeCollected,
      },
      salesOverview,
      recentOrders: orders.slice(0, 5),
      topCourses,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { role } = req.query;
    const filter = role ? { role } : { role: { $in: ['student', 'instructor'] } };
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/instructors', async (req, res) => {
  try {
    const { name, email, phone, center, specialty, bio } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ message: 'Email already exists' });
    const instructor = await User.create({
      name,
      email: email.toLowerCase(),
      password: '$2a$10$seededinstructorpasswordhash000000000000000',
      role: 'instructor',
      phone: phone || '',
      center: center || 'Noida',
      specialty: specialty || 'STEAM & Robotics',
      bio: bio || '',
    });
    emitDataUpdate(req, 'users');
    res.status(201).json(instructor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'users');
    res.json({ message: 'User removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/certificates', async (req, res) => {
  try {
    const certs = await Certificate.find().sort({ issuedAt: -1 });
    res.json(certs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/certificates', async (req, res) => {
  try {
    const { studentId, courseId, grade } = req.body;
    const [student, course] = await Promise.all([
      User.findById(studentId),
      Course.findById(courseId),
    ]);
    if (!student || !course) return res.status(404).json({ message: 'Student or course not found' });

    const cert = await Certificate.create({
      certificateId: `CERT-STM-${Date.now().toString().slice(-6)}`,
      student: student._id,
      studentName: student.name,
      course: course._id,
      courseTitle: course.title,
      grade: grade || 'A+',
    });
    emitDataUpdate(req, 'certificates');
    res.status(201).json(cert);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
