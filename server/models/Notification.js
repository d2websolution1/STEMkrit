import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    roleScope: { type: String, enum: ['all', 'student', 'admin', 'user'], default: 'all' },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['live_class', 'enrollment', 'payment', 'assignment', 'certificate', 'announcement', 'event'],
      default: 'announcement',
    },
    link: { type: String, default: '' },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

export default mongoose.model('Notification', notificationSchema);
