import mongoose from 'mongoose';

const feePaymentSchema = new mongoose.Schema(
  {
    receiptNumber: { type: String, required: true, unique: true },
    admission: { type: mongoose.Schema.Types.ObjectId, ref: 'Admission', required: true },
    admissionNumber: { type: String, required: true },
    studentName: { type: String, required: true },
    studentEmail: { type: String, required: true },
    center: { type: String, default: 'Noida' },
    program: { type: String, default: '' },
    amount: { type: Number, required: true, min: 1 },
    paymentMode: {
      type: String,
      enum: ['UPI', 'Cash', 'Card', 'Bank Transfer', 'Razorpay'],
      default: 'UPI',
    },
    installmentLabel: { type: String, default: 'Fee Payment' },
    transactionRef: { type: String, default: '' },
    remarks: { type: String, default: '' },
    paidAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('FeePayment', feePaymentSchema);
