import http from 'http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';
import { seedDatabase } from './seed/seedData.js';

import Course from './models/Course.js';
import Product from './models/Product.js';
import Location from './models/Location.js';
import Lab from './models/Lab.js';
import User from './models/User.js';

import authRoutes from './routes/auth.js';
import courseRoutes from './routes/courses.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import locationRoutes from './routes/locations.js';
import labRoutes from './routes/labs.js';
import studentRoutes from './routes/student.js';
import adminRoutes from './routes/admin.js';
import enquiryRoutes from './routes/enquiries.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

app.set('io', io);
app.use(cors());
app.use(express.json());

io.on('connection', (socket) => {
  socket.emit('connected', { message: 'Real-time STEMkrit sync active' });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'STEMkrit STEAM Education Academy API',
    database: 'MongoDB Atlas',
    realtime: 'Socket.IO',
  });
});

app.get('/api/public/stats', async (req, res) => {
  try {
    const [coursesCount, productsCount, locationsCount, labsCount, studentsCount, ratingAgg] =
      await Promise.all([
        Course.countDocuments(),
        Product.countDocuments(),
        Location.countDocuments(),
        Lab.countDocuments(),
        User.countDocuments({ role: 'student' }),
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

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    const dbInfo = await connectDB();
    await seedDatabase();
    server.listen(PORT, () => {
      console.log(`STEMkrit Real-Time API running on http://localhost:${PORT} (${dbInfo.mode}: ${dbInfo.host})`);
    });
  } catch (err) {
    console.error('Server startup failed:', err);
    process.exit(1);
  }
}

start();
