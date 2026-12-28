import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  duration: { type: String, default: '15:00' },
  videoUrl: { type: String, required: true },
  description: { type: String, default: '' },
  isFreePreview: { type: Boolean, default: false },
});

const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  lessons: [lessonSchema],
});

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    subtitle: { type: String, default: '' },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['Web Development', 'Data Science', 'Robotics & IoT', 'AI & Machine Learning', 'Digital Marketing'],
      required: true,
    },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    price: { type: Number, required: true },
    originalPrice: { type: Number, default: 0 },
    isFree: { type: Boolean, default: false },
    accessType: { type: String, enum: ['lifetime', 'expiry'], default: 'lifetime' },
    expiryDays: { type: Number, default: 365 },
    notesUrl: { type: String, default: '' },
    isBundle: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    thumbnail: { type: String, default: '' },
    instructorName: { type: String, default: 'STEMkrit Faculty' },
    instructorTitle: { type: String, default: 'Senior STEAM Mentor' },
    duration: { type: String, default: '8 Weeks' },
    rating: { type: Number, default: 4.8 },
    enrollmentsCount: { type: Number, default: 120 },
    modules: [moduleSchema],
    highlights: [{ type: String }],
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Course', courseSchema);
