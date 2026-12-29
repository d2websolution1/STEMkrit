import mongoose from 'mongoose';

const payrollSlipSchema = new mongoose.Schema(
  {
    slipNumber: { type: String, required: true, unique: true },
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    employeeName: { type: String, required: true },
    employeeEmail: { type: String, required: true },
    employeeId: { type: String, default: '' },
    designation: { type: String, default: 'Employee' },
    role: { type: String, default: 'teacher' },
    center: { type: String, default: 'Noida' },
    month: { type: String, required: true }, // e.g. 2026-12
    monthLabel: { type: String, required: true }, // e.g. December 2026
    basicSalary: { type: Number, required: true },
    hra: { type: Number, default: 0 },
    conveyance: { type: Number, default: 0 },
    allowances: { type: Number, default: 0 },
    bonus: { type: Number, default: 0 },
    leaveDeduction: { type: Number, default: 0 },
    advanceDeduction: { type: Number, default: 0 },
    loanDeduction: { type: Number, default: 0 },
    taxDeduction: { type: Number, default: 0 },
    grossEarnings: { type: Number, required: true },
    totalDeductions: { type: Number, required: true },
    netSalary: { type: Number, required: true },
    paymentMode: { type: String, enum: ['Bank Transfer', 'UPI', 'Cheque', 'Cash'], default: 'Bank Transfer' },
    paymentDate: { type: Date },
    status: { type: String, enum: ['pending', 'approved', 'paid'], default: 'pending' },
  },
  { timestamps: true }
);

export default mongoose.model('PayrollSlip', payrollSlipSchema);
