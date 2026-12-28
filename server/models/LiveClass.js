import mongoose from 'mongoose';

const liveClassSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    courseTitle: { type: String, default: 'General STEAM Session' },
    category: {
      type: String,
      enum: ['Web Development', 'Data Science', 'Robotics & IoT', 'AI & Machine Learning', 'Digital Marketing', 'General STEAM'],
      default: 'General STEAM',
    },
    instructorName: { type: String, required: true },
    meetLink: { type: String, required: true },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, default: 60 },
    batchName: { type: String, default: 'Evening Batch' },
    center: { type: String, default: 'Online (All Centers)' },
    description: { type: String, default: '' },
    status: { type: String, enum: ['scheduled', 'live', 'completed'], default: 'scheduled' },
    recordingUrl: { type: String, default: '' },
    attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    chatMessages: [
      {
        userName: { type: String, required: true },
        userRole: { type: String, default: 'student' },
        text: { type: String, required: true },
        sentAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('LiveClass', liveClassSchema);
