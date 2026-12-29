import mongoose from 'mongoose';

const transportSchema = new mongoose.Schema(
  {
    vehicleNumber: { type: String, required: true },
    routeName: { type: String, required: true },
    driverName: { type: String, required: true },
    driverPhone: { type: String, default: '' },
    center: { type: String, default: 'Noida' },
    capacity: { type: Number, default: 30 },
    studentsCount: { type: Number, default: 18 },
    timing: { type: String, default: '8:00 AM / 4:30 PM' },
    status: { type: String, enum: ['active', 'maintenance'], default: 'active' },
  },
  { timestamps: true }
);

export default mongoose.model('Transport', transportSchema);
