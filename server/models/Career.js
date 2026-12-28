import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    resumeUrl: { type: String, default: '' },
    experience: { type: String, default: '' },
    coverNote: { type: String, default: '' },
    status: { type: String, enum: ['new', 'shortlisted', 'rejected'], default: 'new' },
    appliedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const careerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    department: { type: String, default: 'Academics & Robotics' },
    location: { type: String, default: 'Noida' },
    type: { type: String, enum: ['Full-Time', 'Part-Time', 'Internship', 'Remote'], default: 'Full-Time' },
    salaryRange: { type: String, default: '₹4L - ₹8L PA' },
    description: { type: String, required: true },
    requirements: [{ type: String }],
    isActive: { type: Boolean, default: true },
    applications: [applicationSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Career', careerSchema);
