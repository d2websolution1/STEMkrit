import express from 'express';
import Admission from '../models/Admission.js';
import FeePayment from '../models/FeePayment.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

function genAdmissionNo() {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ADM-${year}-${rand}`;
}

function genReceiptNo() {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `RCP-${year}-${rand}`;
}

async function recalcAdmissionFees(admissionId) {
  const admission = await Admission.findById(admissionId);
  if (!admission) return null;

  const payments = await FeePayment.find({ admission: admission._id });
  const paidAmount = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const netFee = Math.max(0, (Number(admission.totalFee) || 0) - (Number(admission.discount) || 0));
  const dueAmount = Math.max(0, netFee - paidAmount);

  let feeStatus = 'unpaid';
  if (netFee === 0 || (paidAmount >= netFee && paidAmount > 0)) {
    feeStatus = 'paid';
  } else if (paidAmount > 0) {
    feeStatus = 'partial';
  }

  admission.paidAmount = paidAmount;
  admission.dueAmount = dueAmount;
  admission.feeStatus = feeStatus;
  await admission.save();
  return admission;
}

// Public Student Online Admission Application
router.post('/apply', async (req, res) => {
  try {
    const { studentName, email, phone, parentName, parentPhone, center, program, batch, address, notes } = req.body;
    if (!studentName?.trim() || !email?.trim() || !phone?.trim() || !program?.trim()) {
      return res.status(400).json({ message: 'Student name, email, phone, and program are required.' });
    }

    const totalFee = Number(req.body.totalFee) || 12000;
    const admission = await Admission.create({
      admissionNumber: genAdmissionNo(),
      studentName: studentName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      parentName: parentName || '',
      parentPhone: parentPhone || '',
      center: center || 'Noida',
      program: program.trim(),
      batch: batch || 'Evening Batch',
      address: address || '',
      totalFee,
      discount: 0,
      paidAmount: 0,
      dueAmount: totalFee,
      feeStatus: 'unpaid',
      status: 'pending',
      notes: notes || '',
    });

    emitDataUpdate(req, 'admissions');
    res.status(201).json(admission);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Student: View own admission & fee receipts
router.get('/my', protect, async (req, res) => {
  try {
    const admissions = await Admission.find({
      $or: [{ studentUser: req.user._id }, { email: req.user.email.toLowerCase() }],
    }).sort({ createdAt: -1 });

    const admissionIds = admissions.map((a) => a._id);
    const receipts = await FeePayment.find({
      $or: [{ admission: { $in: admissionIds } }, { studentEmail: req.user.email.toLowerCase() }],
    }).sort({ paidAt: -1 });

    res.json({ admissions, receipts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: List all fee receipts
router.get('/fees', protect, adminOnly, async (req, res) => {
  try {
    const receipts = await FeePayment.find().sort({ paidAt: -1 });
    res.json(receipts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Delete fee receipt & recalculate admission dues
router.delete('/fees/:feeId', protect, adminOnly, async (req, res) => {
  try {
    const receipt = await FeePayment.findByIdAndDelete(req.params.feeId);
    if (!receipt) return res.status(404).json({ message: 'Fee receipt not found' });
    await recalcAdmissionFees(receipt.admission);
    emitDataUpdate(req, 'admissions');
    emitDataUpdate(req, 'fees');
    res.json({ message: 'Fee receipt deleted and balance recalculated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: List all admissions + live summary KPIs
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status, feeStatus, center, search } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (feeStatus && feeStatus !== 'All') filter.feeStatus = feeStatus;
    if (center && center !== 'All') filter.center = center;
    if (search?.trim()) {
      const rx = { $regex: search.trim(), $options: 'i' };
      filter.$or = [{ studentName: rx }, { email: rx }, { phone: rx }, { admissionNumber: rx }, { program: rx }];
    }

    const [admissions, allAdmissions] = await Promise.all([
      Admission.find(filter).sort({ createdAt: -1 }),
      Admission.find(),
    ]);

    const summary = {
      totalAdmissions: allAdmissions.length,
      pendingCount: allAdmissions.filter((a) => a.status === 'pending').length,
      enrolledCount: allAdmissions.filter((a) => a.status === 'enrolled' || a.status === 'approved').length,
      totalFeeExpected: allAdmissions.reduce((s, a) => s + Math.max(0, (a.totalFee || 0) - (a.discount || 0)), 0),
      totalCollected: allAdmissions.reduce((s, a) => s + (a.paidAmount || 0), 0),
      totalDue: allAdmissions.reduce((s, a) => s + (a.dueAmount || 0), 0),
    };

    res.json({ admissions, summary });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Create Admission directly (with optional initial fee payment)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { initialPayment = 0, paymentMode = 'UPI', transactionRef = '', ...body } = req.body;
    const totalFee = Number(body.totalFee) || 12000;
    const discount = Number(body.discount) || 0;
    const netFee = Math.max(0, totalFee - discount);

    const admission = await Admission.create({
      ...body,
      admissionNumber: genAdmissionNo(),
      email: String(body.email || '').trim().toLowerCase(),
      totalFee,
      discount,
      paidAmount: 0,
      dueAmount: netFee,
      feeStatus: netFee === 0 ? 'paid' : 'unpaid',
      status: body.status || 'enrolled',
    });

    if (Number(initialPayment) > 0) {
      await FeePayment.create({
        receiptNumber: genReceiptNo(),
        admission: admission._id,
        admissionNumber: admission.admissionNumber,
        studentName: admission.studentName,
        studentEmail: admission.email,
        center: admission.center,
        program: admission.program,
        amount: Number(initialPayment),
        paymentMode,
        installmentLabel: Number(initialPayment) >= netFee ? 'Full Fee' : 'Admission Fee',
        transactionRef,
        remarks: 'Initial payment at admission',
      });
    }

    const updated = await recalcAdmissionFees(admission._id);
    emitDataUpdate(req, 'admissions');
    emitDataUpdate(req, 'fees');
    res.status(201).json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin: Update Admission details/status/fees
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.totalFee !== undefined) updates.totalFee = Number(updates.totalFee) || 0;
    if (updates.discount !== undefined) updates.discount = Number(updates.discount) || 0;

    const admission = await Admission.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!admission) return res.status(404).json({ message: 'Admission not found' });

    const recalculated = await recalcAdmissionFees(admission._id);
    emitDataUpdate(req, 'admissions');
    res.json(recalculated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin: Record Fee Payment / Installment
router.post('/:id/fees', protect, adminOnly, async (req, res) => {
  try {
    const { amount, paymentMode, installmentLabel, transactionRef, remarks } = req.body;
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      return res.status(400).json({ message: 'Payment amount must be greater than 0.' });
    }

    const admission = await Admission.findById(req.params.id);
    if (!admission) return res.status(404).json({ message: 'Admission not found' });

    const receipt = await FeePayment.create({
      receiptNumber: genReceiptNo(),
      admission: admission._id,
      admissionNumber: admission.admissionNumber,
      studentName: admission.studentName,
      studentEmail: admission.email,
      center: admission.center,
      program: admission.program,
      amount: amt,
      paymentMode: paymentMode || 'UPI',
      installmentLabel: installmentLabel || 'Installment',
      transactionRef: transactionRef || '',
      remarks: remarks || '',
    });

    const updatedAdmission = await recalcAdmissionFees(admission._id);
    emitDataUpdate(req, 'admissions');
    emitDataUpdate(req, 'fees');
    res.status(201).json({ receipt, admission: updatedAdmission });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin: Delete Admission & associated fee receipts
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await FeePayment.deleteMany({ admission: req.params.id });
    const deleted = await Admission.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Admission not found' });
    emitDataUpdate(req, 'admissions');
    emitDataUpdate(req, 'fees');
    res.json({ message: 'Admission deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
