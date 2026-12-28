import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actorName: { type: String, default: 'System' },
    actorRole: { type: String, default: 'admin' },
    action: { type: String, required: true },
    resource: { type: String, required: true },
    details: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('ActivityLog', activityLogSchema);
