import mongoose from 'mongoose';

const enrollmentSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    enrolledAt: { type: Date, default: Date.now },
    completedLessons: [{ type: String }],
    progress: { type: Number, default: 0 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'instructor', 'admin'], default: 'student' },
    phone: { type: String, default: '' },
    center: { type: String, default: 'Noida' },
    bio: { type: String, default: '' },
    specialty: { type: String, default: '' },
    avatar: { type: String, default: '' },
    enrolledCourses: [enrollmentSchema],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    productWishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    xp: { type: Number, default: 120 },
    streakDays: { type: Number, default: 3 },
    lastStudyDate: { type: Date, default: Date.now },
    badges: [{ type: String }],
    recentlyViewedCourses: [
      {
        course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
        viewedAt: { type: Date, default: Date.now },
      },
    ],
    parentAccessCode: { type: String, default: 'PAR-2026' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
