import mongoose from 'mongoose';

const replySchema = new mongoose.Schema(
  {
    userName: { type: String, required: true },
    userRole: { type: String, default: 'student' },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

const discussionSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    userRole: { type: String, default: 'student' },
    question: { type: String, required: true, trim: true },
    replies: [replySchema],
  },
  { timestamps: true }
);

export default mongoose.model('Discussion', discussionSchema);
