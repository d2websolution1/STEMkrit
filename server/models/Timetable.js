import mongoose from 'mongoose';

const timetableSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subject: { type: String, default: 'Robotics' },
    teacherName: { type: String, required: true },
    batch: { type: String, default: 'Evening Batch' },
    center: { type: String, default: 'Noida' },
    dayOfWeek: { type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], default: 'Mon' },
    startTime: { type: String, default: '10:00 AM' },
    endTime: { type: String, default: '11:30 AM' },
    room: { type: String, default: 'ATL Lab 1' },
  },
  { timestamps: true }
);

export default mongoose.model('Timetable', timetableSchema);
