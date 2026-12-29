import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    userName: { type: String, required: true },
    userEmail: { type: String, default: '' },
    role: { type: String, default: 'student' },
    subjectType: { type: String, enum: ['student', 'teacher', 'staff'], default: 'student' },
    center: { type: String, default: 'Noida' },
    batch: { type: String, default: 'General' },
    dateKey: { type: String, required: true }, // YYYY-MM-DD
    status: { type: String, enum: ['present', 'absent', 'late', 'half_day', 'leave'], default: 'present' },
    checkIn: { type: String, default: '' },
    checkOut: { type: String, default: '' },
    workingHours: { type: Number, default: 0 },
    method: { type: String, enum: ['manual', 'qr', 'self'], default: 'manual' },
    markedByName: { type: String, default: 'Admin' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Attendance', attendanceSchema);
