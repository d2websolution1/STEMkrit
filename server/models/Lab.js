import mongoose from 'mongoose';

const labSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    subtitle: { type: String, required: true },
    type: { type: String, enum: ['ATL', 'ICT', 'STEAM'], required: true },
    description: { type: String, required: true },
    equipment: [{ type: String }],
    capacity: { type: Number, default: 30 },
    centers: [{ type: String }],
    image: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Lab', labSchema);
