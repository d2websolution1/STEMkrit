import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    certificateId: { type: String, required: true, unique: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    courseTitle: { type: String, required: true },
    issuedAt: { type: Date, default: Date.now },
    grade: { type: String, default: 'A+' },
  },
  { timestamps: true }
);

export default mongoose.model('Certificate', certificateSchema);
