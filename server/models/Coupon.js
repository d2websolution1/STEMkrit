import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: '' },
    discountPercent: { type: Number, required: true, min: 1, max: 90 },
    maxDiscount: { type: Number, default: 2000 },
    minAmount: { type: Number, default: 0 },
    usageLimit: { type: Number, default: 500 },
    usedCount: { type: Number, default: 0 },
    expiresAt: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Coupon', couponSchema);
