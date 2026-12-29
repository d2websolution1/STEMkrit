import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { seedDatabase } from './seed/seedData.js';

import Course from './models/Course.js';
import Product from './models/Product.js';
import Location from './models/Location.js';
import Lab from './models/Lab.js';
import User from './models/User.js';
import LiveClass from './models/LiveClass.js';
import TestSeries from './models/TestSeries.js';
import QuestionPaper from './models/QuestionPaper.js';
import Event from './models/Event.js';
import ProjectShowcase from './models/ProjectShowcase.js';
import BlogPost from './models/BlogPost.js';
import { securityHeaders, rateLimiter } from './middleware/security.js';

import authRoutes from './routes/auth.js';
import courseRoutes from './routes/courses.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import locationRoutes from './routes/locations.js';
import labRoutes from './routes/labs.js';
import studentRoutes from './routes/student.js';
import adminRoutes from './routes/admin.js';
import enquiryRoutes from './routes/enquiries.js';
import liveClassRoutes from './routes/liveClasses.js';
import examRoutes from './routes/exams.js';
import communityRoutes from './routes/community.js';
import admissionRoutes from './routes/admissions.js';
import academyRoutes from './routes/academy.js';
import lmsRoutes from './routes/lms.js';
import erpRoutes from './routes/erp.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config();

const app = express();
app.use(securityHeaders);
app.use(rateLimiter({ windowMs: 60_000, max: 400 }));
app.use(cors());
app.use(express.json());

let seedPromise = null;
export async function ensureDBReady() {
  const info = await connectDB();
  if (!seedPromise) {
    seedPromise = seedDatabase().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
  return info;
}

app.use('/api', async (req, res, next) => {
  try {
    await ensureDBReady();
    next();
  } catch (err) {
    console.error('Database initialization error:', err);
    res.status(500).json({ message: 'Database connection failed', error: err.message });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'STEMkrit STEAM Education Academy API',
    database: 'MongoDB Atlas',
    realtime: process.env.VERCEL ? 'Serverless Sync' : 'Socket.IO',
  });
});

app.get('/api/public/stats', async (req, res) => {
  try {
    const [
      coursesCount,
      productsCount,
      locationsCount,
      labsCount,
      studentsCount,
      liveClassesCount,
      testSeriesCount,
      questionPapersCount,
      eventsCount,
      projectsCount,
      blogsCount,
      ratingAgg,
    ] = await Promise.all([
      Course.countDocuments(),
      Product.countDocuments(),
      Location.countDocuments(),
      Lab.countDocuments(),
      User.countDocuments({ role: 'student' }),
      LiveClass.countDocuments(),
      TestSeries.countDocuments(),
      QuestionPaper.countDocuments(),
      Event.countDocuments(),
      ProjectShowcase.countDocuments({ status: 'approved' }),
      BlogPost.countDocuments({ isPublished: true }),
      Course.aggregate([
        { $group: { _id: null, avgRating: { $avg: '$rating' }, totalEnrollments: { $sum: '$enrollmentsCount' } } },
      ]),
    ]);

    const avgRating = ratingAgg[0]?.avgRating ? Number(ratingAgg[0].avgRating.toFixed(1)) : 4.8;
    const totalEnrollments = ratingAgg[0]?.totalEnrollments || studentsCount;

    res.json({
      coursesCount,
      productsCount,
      locationsCount,
      labsCount,
      studentsCount,
      liveClassesCount,
      testSeriesCount,
      questionPapersCount,
      eventsCount,
      projectsCount,
      blogsCount,
      totalEnrollments,
      avgRating,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/labs', labRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/live-classes', liveClassRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/admissions', admissionRoutes);
app.use('/api/academy', academyRoutes);
app.use('/api/lms', lmsRoutes);
app.use('/api/erp', erpRoutes);
app.use('/api', communityRoutes);

export default app;
