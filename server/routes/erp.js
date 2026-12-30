import express from 'express';
import bcrypt from 'bcryptjs';
import Attendance from '../models/Attendance.js';
import LeaveRequest from '../models/LeaveRequest.js';
import PayrollSlip from '../models/PayrollSlip.js';
import StaffTask from '../models/StaffTask.js';
import Timetable from '../models/Timetable.js';
import Transport from '../models/Transport.js';
import LibraryBook from '../models/LibraryBook.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

const MANAGER_ROLES = ['admin', 'branch_admin', 'hr_manager', 'accountant'];
const TEACHER_ROLES = ['admin', 'branch_admin', 'teacher', 'instructor'];

function allowRoles(roles) {
  return (req, res, next) => {
    if (req.user && roles.includes(req.user.role)) return next();
    return res.status(403).json({ message: 'Access denied for your role.' });
  };
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function formatMonthLabel(monthStr) {
  const [y, m] = monthStr.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
}

// --- STUDENTS LIST FOR ATTENDANCE ---
router.get('/students', protect, allowRoles(TEACHER_ROLES), async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('name email center phone').sort({ name: 1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- EMPLOYEES / STAFF / TEACHERS DIRECTORY ---
router.get('/employees', protect, allowRoles([...MANAGER_ROLES, 'teacher', 'instructor']), async (req, res) => {
  try {
    const filter = { role: { $in: ['teacher', 'instructor', 'staff', 'hr_manager', 'accountant', 'branch_admin'] } };
    if (req.query.role) filter.role = req.query.role;
    const employees = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/employees', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = 'staff',
      phone = '',
      center = 'Noida',
      designation = 'Executive',
      department = 'Operations',
      basicSalary = 15000,
      hra = 2500,
      conveyance = 1000,
      allowances = 1000,
    } = req.body;
    const existing = await User.findOne({ email: String(email).toLowerCase() });
    if (existing) return res.status(400).json({ message: 'Email already exists.' });
    const hashed = await bcrypt.hash(password || 'stemkrit123', 10);
    const emp = await User.create({
      name,
      email: String(email).toLowerCase(),
      password: hashed,
      role,
      phone,
      center,
      employeeId: `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
      designation,
      department,
      basicSalary: Number(basicSalary) || 0,
      hra: Number(hra) || 0,
      conveyance: Number(conveyance) || 0,
      allowances: Number(allowances) || 0,
    });
    emitDataUpdate(req, 'employees');
    res.status(201).json(emp);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/employees/:id', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.password;
    ['basicSalary', 'hra', 'conveyance', 'allowances'].forEach((k) => {
      if (updates[k] !== undefined) updates[k] = Number(updates[k]) || 0;
    });
    const emp = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    emitDataUpdate(req, 'employees');
    res.json(emp);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/employees/:id', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'employees');
    res.json({ message: 'Employee deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/employees/:id/salary', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    const emp = await User.findByIdAndUpdate(
      req.params.id,
      {
        basicSalary: Number(req.body.basicSalary) || 0,
        hra: Number(req.body.hra) || 0,
        conveyance: Number(req.body.conveyance) || 0,
        allowances: Number(req.body.allowances) || 0,
        designation: req.body.designation,
      },
      { new: true }
    ).select('-password');
    emitDataUpdate(req, 'employees');
    res.json(emp);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// --- ATTENDANCE MANAGEMENT ---
router.get('/attendance', protect, allowRoles([...MANAGER_ROLES, 'teacher', 'instructor']), async (req, res) => {
  try {
    const { dateKey, subjectType, center } = req.query;
    const filter = {};
    if (dateKey) filter.dateKey = dateKey;
    if (subjectType && subjectType !== 'All') filter.subjectType = subjectType;
    if (center && center !== 'All') filter.center = center;
    const records = await Attendance.find(filter).sort({ createdAt: -1 }).limit(200);
    const presentCount = records.filter((r) => r.status === 'present').length;
    const lateCount = records.filter((r) => r.status === 'late').length;
    const absentCount = records.filter((r) => r.status === 'absent').length;
    const rate = records.length ? Math.round(((presentCount + lateCount) / records.length) * 100) : 0;

    res.json({
      records,
      summary: { total: records.length, presentCount, lateCount, absentCount, rate },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/attendance/my', protect, async (req, res) => {
  try {
    const records = await Attendance.find({
      $or: [{ user: req.user._id }, { userEmail: req.user.email }],
    }).sort({ dateKey: -1, createdAt: -1 });

    const present = records.filter((r) => r.status === 'present' || r.status === 'late').length;
    const rate = records.length ? Math.round((present / records.length) * 100) : 100;
    const todayRec = records.find((r) => r.dateKey === todayKey()) || null;
    res.json({ records, rate, todayRecord: todayRec });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/attendance/mark', protect, allowRoles(TEACHER_ROLES), async (req, res) => {
  try {
    const {
      userId,
      userName,
      userEmail,
      subjectType = 'student',
      center = 'Noida',
      batch = 'General',
      status = 'present',
      dateKey = todayKey(),
      method = 'manual',
      checkIn,
      checkOut = '',
      notes = '',
    } = req.body;
    const defaultCheckIn =
      status === 'present' || status === 'late'
        ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : '';
    const rec = await Attendance.findOneAndUpdate(
      { userEmail: userEmail || undefined, userName, dateKey, subjectType },
      {
        user: userId || undefined,
        userName,
        userEmail: userEmail || '',
        role: subjectType,
        subjectType,
        center,
        batch,
        dateKey,
        status,
        method,
        notes,
        markedByName: req.user.name,
        checkIn: checkIn !== undefined && checkIn !== '' ? checkIn : defaultCheckIn,
        checkOut,
      },
      { new: true, upsert: true }
    );
    emitDataUpdate(req, 'attendance');
    res.status(201).json(rec);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/attendance/:id', protect, allowRoles(TEACHER_ROLES), async (req, res) => {
  try {
    const rec = await Attendance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!rec) return res.status(404).json({ message: 'Attendance record not found' });
    emitDataUpdate(req, 'attendance');
    res.json(rec);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/attendance/:id', protect, allowRoles(TEACHER_ROLES), async (req, res) => {
  try {
    const deleted = await Attendance.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Attendance record not found' });
    emitDataUpdate(req, 'attendance');
    res.json({ message: 'Attendance record deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/attendance/punch', protect, async (req, res) => {
  try {
    const { action } = req.body; // 'in' | 'out'
    const key = todayKey();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const subjectType = ['teacher', 'instructor'].includes(req.user.role) ? 'teacher' : 'staff';

    let rec = await Attendance.findOne({ user: req.user._id, dateKey: key });
    if (action === 'in') {
      const hour = new Date().getHours();
      const status = hour >= 10 ? 'late' : 'present';
      if (!rec) {
        rec = await Attendance.create({
          user: req.user._id,
          userName: req.user.name,
          userEmail: req.user.email,
          role: req.user.role,
          subjectType,
          center: req.user.center || 'Noida',
          dateKey: key,
          status,
          checkIn: nowTime,
          method: req.body.method || 'self',
          markedByName: req.user.name,
        });
      }
    } else if (action === 'out' && rec) {
      rec.checkOut = nowTime;
      const ms = Date.now() - new Date(rec.createdAt).getTime();
      rec.workingHours = Math.max(0.1, Number((ms / 3600000).toFixed(2)));
      await rec.save();
    }
    emitDataUpdate(req, 'attendance');
    res.json(rec);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// --- LEAVE MANAGEMENT ---
router.get('/leaves', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    const leaves = await LeaveRequest.find().sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/leaves/my', protect, async (req, res) => {
  try {
    const leaves = await LeaveRequest.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/leaves', protect, async (req, res) => {
  try {
    const isManager = MANAGER_ROLES.includes(req.user.role);
    const start = new Date(req.body.startDate);
    const end = new Date(req.body.endDate);
    const days = Math.max(1, Math.round((end - start) / 86400000) + 1);
    const leave = await LeaveRequest.create({
      user: req.body.user || req.user._id,
      userName: (isManager && req.body.userName) ? req.body.userName : req.user.name,
      userEmail: (isManager && req.body.userEmail) ? req.body.userEmail : req.user.email,
      role: (isManager && req.body.role) ? req.body.role : req.user.role,
      center: (isManager && req.body.center) ? req.body.center : (req.user.center || 'Noida'),
      leaveType: req.body.leaveType || 'Casual',
      startDate: start,
      endDate: end,
      days,
      reason: req.body.reason,
      status: (isManager && req.body.status) ? req.body.status : 'pending',
    });
    await Notification.create({
      roleScope: 'admin',
      title: `Leave Request: ${leave.userName}`,
      message: `${days} day(s) ${leave.leaveType} leave (${leave.role})`,
      type: 'announcement',
      link: '/admin/leaves',
    });
    emitDataUpdate(req, 'leaves');
    res.status(201).json(leave);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/leaves/:id', protect, async (req, res) => {
  try {
    const isManager = MANAGER_ROLES.includes(req.user.role);
    const leave = await LeaveRequest.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave not found' });
    const start = new Date(req.body.startDate || leave.startDate);
    const end = new Date(req.body.endDate || leave.endDate);
    if (isManager) {
      if (req.body.userName) leave.userName = req.body.userName;
      if (req.body.userEmail) leave.userEmail = req.body.userEmail;
      if (req.body.role) leave.role = req.body.role;
      if (req.body.center) leave.center = req.body.center;
      if (req.body.status) leave.status = req.body.status;
    }
    leave.leaveType = req.body.leaveType || leave.leaveType;
    leave.startDate = start;
    leave.endDate = end;
    leave.days = Math.max(1, Math.round((end - start) / 86400000) + 1);
    leave.reason = req.body.reason || leave.reason;
    await leave.save();
    emitDataUpdate(req, 'leaves');
    res.json(leave);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/leaves/:id', protect, async (req, res) => {
  try {
    const deleted = await LeaveRequest.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Leave not found' });
    emitDataUpdate(req, 'leaves');
    res.json({ message: 'Leave request deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/leaves/:id/status', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    const leave = await LeaveRequest.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, reviewedBy: req.user.name },
      { new: true }
    );
    if (!leave) return res.status(404).json({ message: 'Leave not found' });
    await Notification.create({
      recipient: leave.user,
      roleScope: 'user',
      title: `Leave ${req.body.status.toUpperCase()}`,
      message: `Your ${leave.leaveType} leave (${leave.days} day(s)) was ${req.body.status} by ${req.user.name}.`,
      type: 'announcement',
    });
    emitDataUpdate(req, 'leaves');
    res.json(leave);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// --- HR & PAYROLL MANAGEMENT ---
router.get('/payroll', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    const slips = await PayrollSlip.find().sort({ month: -1, createdAt: -1 });
    const summary = {
      totalGross: slips.reduce((s, x) => s + (x.grossEarnings || 0), 0),
      totalDeductions: slips.reduce((s, x) => s + (x.totalDeductions || 0), 0),
      totalNet: slips.reduce((s, x) => s + (x.netSalary || 0), 0),
      paidTotal: slips.filter((x) => x.status === 'paid').reduce((s, x) => s + (x.netSalary || 0), 0),
      pendingCount: slips.filter((x) => x.status !== 'paid').length,
    };
    res.json({ slips, summary });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/payroll/my', protect, async (req, res) => {
  try {
    const slips = await PayrollSlip.find({
      $or: [{ employee: req.user._id }, { employeeEmail: req.user.email }],
    }).sort({ month: -1, createdAt: -1 });
    res.json(slips);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/payroll/generate', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    const month = req.body.month || todayKey().slice(0, 7);
    const monthLabel = formatMonthLabel(month);
    const employees = await User.find({
      role: { $in: ['teacher', 'instructor', 'staff', 'hr_manager', 'accountant', 'branch_admin'] },
    });

    let createdCount = 0;
    for (const emp of employees) {
      const exists = await PayrollSlip.findOne({ employee: emp._id, month });
      if (exists) continue;

      const basicSalary = emp.basicSalary || (emp.role === 'staff' ? 14000 : 20000);
      const hra = emp.hra || (emp.role === 'staff' ? 2000 : 3000);
      const conveyance = emp.conveyance || 0;
      const allowances = emp.allowances || (emp.role === 'staff' ? 1500 : 2000);
      const bonus = Number(req.body.bonus || 0);
      const leaveDeduction = 500;
      const grossEarnings = basicSalary + hra + conveyance + allowances + bonus;
      const totalDeductions = leaveDeduction;
      const netSalary = Math.max(0, grossEarnings - totalDeductions);

      await PayrollSlip.create({
        slipNumber: `PAY-${month.replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
        employee: emp._id,
        employeeName: emp.name,
        employeeEmail: emp.email,
        employeeId: emp.employeeId || 'EMP-1001',
        designation: emp.designation || (emp.role === 'staff' ? 'Academy Staff' : 'Teacher'),
        role: emp.role,
        center: emp.center || 'Noida',
        month,
        monthLabel,
        basicSalary,
        hra,
        conveyance,
        allowances,
        bonus,
        leaveDeduction,
        grossEarnings,
        totalDeductions,
        netSalary,
        status: 'pending',
      });
      createdCount += 1;
    }

    emitDataUpdate(req, 'payroll');
    res.status(201).json({ message: `Generated ${createdCount} payroll slip(s) for ${monthLabel}.`, createdCount });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/payroll', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    const b = req.body;
    const basicSalary = Number(b.basicSalary) || 0;
    const hra = Number(b.hra) || 0;
    const conveyance = Number(b.conveyance) || 0;
    const allowances = Number(b.allowances) || 0;
    const bonus = Number(b.bonus) || 0;
    const leaveDeduction = Number(b.leaveDeduction) || 0;
    const advanceDeduction = Number(b.advanceDeduction) || 0;
    const loanDeduction = Number(b.loanDeduction) || 0;
    const taxDeduction = Number(b.taxDeduction) || 0;
    const grossEarnings = basicSalary + hra + conveyance + allowances + bonus;
    const totalDeductions = leaveDeduction + advanceDeduction + loanDeduction + taxDeduction;
    const netSalary = Math.max(0, grossEarnings - totalDeductions);
    const month = b.month || todayKey().slice(0, 7);

    const slip = await PayrollSlip.create({
      slipNumber: `PAY-${month.replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
      employee: b.employee || req.user._id,
      employeeName: b.employeeName,
      employeeEmail: b.employeeEmail || '',
      designation: b.designation || 'Employee',
      role: b.role || 'staff',
      center: b.center || 'Noida',
      month,
      monthLabel: formatMonthLabel(month),
      basicSalary,
      hra,
      conveyance,
      allowances,
      bonus,
      leaveDeduction,
      advanceDeduction,
      loanDeduction,
      taxDeduction,
      grossEarnings,
      totalDeductions,
      netSalary,
      paymentMode: b.paymentMode || 'Bank Transfer',
      status: b.status || 'pending',
    });
    emitDataUpdate(req, 'payroll');
    res.status(201).json(slip);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/payroll/:id', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    const existing = await PayrollSlip.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Slip not found' });
    const b = { ...existing.toObject(), ...req.body };
    const grossEarnings =
      (Number(b.basicSalary) || 0) +
      (Number(b.hra) || 0) +
      (Number(b.conveyance) || 0) +
      (Number(b.allowances) || 0) +
      (Number(b.bonus) || 0);
    const totalDeductions =
      (Number(b.leaveDeduction) || 0) +
      (Number(b.advanceDeduction) || 0) +
      (Number(b.loanDeduction) || 0) +
      (Number(b.taxDeduction) || 0);
    const netSalary = Math.max(0, grossEarnings - totalDeductions);
    const updated = await PayrollSlip.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        grossEarnings,
        totalDeductions,
        netSalary,
        monthLabel: req.body.month ? formatMonthLabel(req.body.month) : existing.monthLabel,
      },
      { new: true }
    );
    emitDataUpdate(req, 'payroll');
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/payroll/:id', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    await PayrollSlip.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'payroll');
    res.json({ message: 'Payroll slip deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/payroll/:id/status', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    const updates = { status: req.body.status };
    if (req.body.paymentMode) updates.paymentMode = req.body.paymentMode;
    if (req.body.status === 'paid') updates.paymentDate = new Date();
    const slip = await PayrollSlip.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!slip) return res.status(404).json({ message: 'Slip not found' });
    emitDataUpdate(req, 'payroll');
    res.json(slip);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// --- STAFF TASKS ---
router.get('/tasks', protect, async (req, res) => {
  try {
    const filter = MANAGER_ROLES.includes(req.user.role)
      ? {}
      : { $or: [{ assignedTo: req.user._id }, { assignedToName: 'All Staff' }] };
    const tasks = await StaffTask.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/tasks', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    const task = await StaffTask.create(req.body);
    emitDataUpdate(req, 'tasks');
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/tasks/:id', protect, async (req, res) => {
  try {
    const task = await StaffTask.findByIdAndUpdate(req.params.id, req.body, { new: true });
    emitDataUpdate(req, 'tasks');
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/tasks/:id', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    await StaffTask.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'tasks');
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- TIMETABLE ---
router.get('/timetable', async (req, res) => {
  try {
    const items = await Timetable.find().sort({ dayOfWeek: 1, startTime: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/timetable', protect, allowRoles(TEACHER_ROLES), async (req, res) => {
  try {
    const item = await Timetable.create(req.body);
    emitDataUpdate(req, 'timetable');
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/timetable/:id', protect, allowRoles(TEACHER_ROLES), async (req, res) => {
  try {
    const item = await Timetable.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ message: 'Timetable entry not found' });
    emitDataUpdate(req, 'timetable');
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/timetable/:id', protect, allowRoles(TEACHER_ROLES), async (req, res) => {
  try {
    await Timetable.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'timetable');
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- TRANSPORT ---
router.get('/transport', protect, async (req, res) => {
  try {
    res.json(await Transport.find().sort({ createdAt: -1 }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/transport', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    const item = await Transport.create(req.body);
    emitDataUpdate(req, 'transport');
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/transport/:id', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    const item = await Transport.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ message: 'Vehicle not found' });
    emitDataUpdate(req, 'transport');
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/transport/:id', protect, allowRoles(MANAGER_ROLES), async (req, res) => {
  try {
    await Transport.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'transport');
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- LIBRARY ---
router.get('/library', protect, async (req, res) => {
  try {
    res.json(await LibraryBook.find().sort({ createdAt: -1 }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/library', protect, allowRoles([...MANAGER_ROLES, 'staff']), async (req, res) => {
  try {
    const book = await LibraryBook.create({ ...req.body, availableCopies: req.body.totalCopies || 10 });
    emitDataUpdate(req, 'library');
    res.status(201).json(book);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/library/:id', protect, allowRoles([...MANAGER_ROLES, 'staff']), async (req, res) => {
  try {
    const book = await LibraryBook.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!book) return res.status(404).json({ message: 'Book not found' });
    emitDataUpdate(req, 'library');
    res.json(book);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/library/:id', protect, allowRoles([...MANAGER_ROLES, 'staff']), async (req, res) => {
  try {
    await LibraryBook.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'library');
    res.json({ message: 'Book deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/library/:id/issue', protect, allowRoles([...MANAGER_ROLES, 'staff']), async (req, res) => {
  try {
    const book = await LibraryBook.findById(req.params.id);
    if (!book || book.availableCopies <= 0) {
      return res.status(400).json({ message: 'No copies available.' });
    }
    book.issuedRecords.push({ borrowerName: req.body.borrowerName, borrowerEmail: req.body.borrowerEmail || '' });
    book.availableCopies -= 1;
    await book.save();
    emitDataUpdate(req, 'library');
    res.json(book);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
