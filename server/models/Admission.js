import mongoose from 'mongoose';

const admissionSchema = new mongoose.Schema(
  {
    admissionNumber: { type: String, required: true, unique: true },
    studentName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    parentName: { type: String, default: '' },
    parentPhone: { type: String, default: '' },
    center: {
      type: String,
      enum: ['Noida', 'Gurugram', 'Delhi', 'Lucknow'],
      default: 'Noida',
    },
    program: { type: String, required: true },
    batch: {
      type: String,
      enum: ['Morning Batch', 'Evening Batch', 'Weekend Batch', 'Online Live'],
      default: 'Evening Batch',
    },
    address: { type: String, default: '' },
    totalFee: { type: Number, default: 12000 },
    discount: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    dueAmount: { type: Number, default: 12000 },
    feeStatus: { type: String, enum: ['unpaid', 'partial', 'paid'], default: 'unpaid' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'enrolled', 'rejected'],
      default: 'pending',
    },
    notes: { type: String, default: '' },
    studentUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Admission', admissionSchema);
