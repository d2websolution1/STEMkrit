import mongoose from 'mongoose';

const projectShowcaseSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    studentName: { type: String, required: true },
    center: { type: String, default: 'Noida' },
    title: { type: String, required: true, trim: true },
    category: { type: String, default: 'Robotics & IoT' },
    description: { type: String, required: true },
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?auto=format&fit=crop&w=800&q=80',
    },
    demoUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    likes: { type: Number, default: 0 },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

export default mongoose.model('ProjectShowcase', projectShowcaseSchema);
