import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema(
  {
    city: { type: String, required: true },
    state: { type: String, required: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    timings: { type: String, default: 'Mon - Sat: 9:00 AM - 7:00 PM' },
    labsAvailable: [{ type: String }],
    studentsCount: { type: Number, default: 2500 },
    centerHead: { type: String, default: 'Center Director' },
    mapEmbedUrl: { type: String, default: '' },
    image: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Location', locationSchema);
