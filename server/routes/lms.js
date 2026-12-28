import express from 'express';
import Assignment from '../models/Assignment.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import Course from '../models/Course.js';
import LiveClass from '../models/LiveClass.js';
import ExamAttempt from '../models/ExamAttempt.js';
import Admission from '../models/Admission.js';
import FeePayment from '../models/FeePayment.js';
import Certificate from '../models/Certificate.js';
import TestSeries from '../models/TestSeries.js';
import Location from '../models/Location.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

// --- ASSIGNMENTS ---
router.get('/assignments', protect, async (req, res) => {
  try {
    const assignments = await Assignment.find().sort({ dueDate: 1 });
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/assignments', protect, adminOnly, async (req, res) => {
  try {
    const assignment = await Assignment.create(req.body);
    await Notification.create({
      roleScope: 'student',
      title: `New Assignment: ${assignment.title}`,
      message: `Due on ${new Date(assignment.dueDate).toLocaleDateString()} • Max ${assignment.maxMarks} Marks`,
      type: 'assignment',
      link: '/student/assignments',
    });
    emitDataUpdate(req, 'assignments');
    emitDataUpdate(req, 'notifications');
    res.status(201).json(assignment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/assignments/:id/submit', protect, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    const existing = assignment.submissions.find((s) => s.student.toString() === req.user._id.toString());
    if (existing) {
      existing.submissionUrl = req.body.submissionUrl || existing.submissionUrl;
      existing.notes = req.body.notes || existing.notes;
      existing.submittedAt = new Date();
    } else {
      assignment.submissions.push({
        student: req.user._id,
        studentName: req.user.name,
        studentEmail: req.user.email,
        submissionUrl: req.body.submissionUrl || '',
        notes: req.body.notes || '',
      });
      await User.findByIdAndUpdate(req.user._id, { $inc: { xp: 50 } });
    }
    await assignment.save();
    emitDataUpdate(req, 'assignments');
    res.status(201).json(assignment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/assignments/:id/grade/:subId', protect, adminOnly, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    const sub = assignment.submissions.id(req.params.subId);
    if (!sub) return res.status(404).json({ message: 'Submission not found' });
    sub.score = Number(req.body.score);
    sub.feedback = req.body.feedback || '';
    sub.status = 'graded';
    await assignment.save();
    await Notification.create({
      recipient: sub.student,
      roleScope: 'user',
      title: `Assignment Graded: ${assignment.title}`,
      message: `Score: ${sub.score}/${assignment.maxMarks}. ${sub.feedback}`,
      type: 'assignment',
      link: '/student/assignments',
    });
    emitDataUpdate(req, 'assignments');
    emitDataUpdate(req, 'notifications');
    res.json(assignment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/assignments/:id', protect, adminOnly, async (req, res) => {
  try {
    await Assignment.findByIdAndDelete(req.params.id);
    emitDataUpdate(req, 'assignments');
    res.json({ message: 'Assignment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- NOTIFICATIONS ---
router.get('/notifications', protect, async (req, res) => {
  try {
    const scopeFilter =
      req.user.role === 'admin'
        ? { roleScope: { $in: ['all', 'admin'] } }
        : {
            $or: [
              { roleScope: { $in: ['all', 'student'] } },
              { recipient: req.user._id },
            ],
          };
    const items = await Notification.find(scopeFilter).sort({ createdAt: -1 }).limit(30);
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/notifications', protect, adminOnly, async (req, res) => {
  try {
    const notif = await Notification.create({
      ...req.body,
      roleScope: req.body.roleScope || 'all',
    });
    emitDataUpdate(req, 'notifications');
    res.status(201).json(notif);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/notifications/:id/read', protect, async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { $addToSet: { readBy: req.user._id } });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// --- GAMIFICATION LEADERBOARD & RECENTLY VIEWED ---
router.get('/leaderboard', async (req, res) => {
  try {
    const leaders = await User.find({ role: 'student' })
      .select('name center xp streakDays badges enrolledCourses')
      .sort({ xp: -1, streakDays: -1 })
      .limit(10);
    res.json(leaders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/track-view/:courseId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.recentlyViewedCourses = (user.recentlyViewedCourses || []).filter(
      (r) => r.course.toString() !== req.params.courseId
    );
    user.recentlyViewedCourses.unshift({ course: req.params.courseId, viewedAt: new Date() });
    user.recentlyViewedCourses = user.recentlyViewedCourses.slice(0, 6);
    await user.save();
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// --- PARENT PORTAL ---
router.post('/parent/lookup', async (req, res) => {
  try {
    const { studentEmail, accessCode } = req.body;
    if (!studentEmail || !accessCode) {
      return res.status(400).json({ message: 'Student email and Parent Access Code are required.' });
    }
    const student = await User.findOne({
      email: String(studentEmail).trim().toLowerCase(),
      role: 'student',
    })
      .select('-password')
      .populate('enrolledCourses.course', 'title category thumbnail');

    if (!student) {
      return res.status(404).json({ message: 'No student found with that email.' });
    }
    if (String(student.parentAccessCode || 'PAR-2026').toUpperCase() !== String(accessCode).trim().toUpperCase()) {
      return res.status(401).json({ message: 'Invalid Parent Access Code. (Demo code: PAR-2026)' });
    }

    const [attempts, certificates, admissions, receipts, classesAttended] = await Promise.all([
      ExamAttempt.find({ student: student._id }).sort({ createdAt: -1 }),
      Certificate.find({ student: student._id }).sort({ issuedAt: -1 }),
      Admission.find({ $or: [{ studentUser: student._id }, { email: student.email }] }),
      FeePayment.find({ studentEmail: student.email }).sort({ paidAt: -1 }),
      LiveClass.find({ attendees: student._id }).select('title scheduledAt instructorName status'),
    ]);

    const enrolled = student.enrolledCourses.filter((e) => e.course);
    const overallProgress = enrolled.length
      ? Math.round(enrolled.reduce((s, e) => s + (e.progress || 0), 0) / enrolled.length)
      : 0;

    res.json({
      student: {
        name: student.name,
        email: student.email,
        center: student.center,
        xp: student.xp || 0,
        streakDays: student.streakDays || 0,
        badges: student.badges || [],
      },
      overallProgress,
      enrolledCourses: enrolled,
      examAttempts: attempts,
      certificates,
      admissions,
      receipts,
      classesAttended,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- AI LEARNING ASSISTANT (Context-Aware using Live MongoDB!) ---
router.post('/ai-assistant', async (req, res) => {
  try {
    const query = String(req.body.message || '').trim();
    const q = query.toLowerCase();
    if (!query) return res.status(400).json({ message: 'Please enter a question.' });

    const [courses, liveClasses, series, locations] = await Promise.all([
      Course.find().select('title category price level duration isFree slug').limit(10),
      LiveClass.find({ status: { $in: ['live', 'scheduled'] } }).select('title instructorName status meetLink').limit(4),
      TestSeries.find({ isPublished: true }).select('title category').limit(4),
      Location.find().select('city state phone'),
    ]);

    let reply = '';
    let suggestions = ['Show Robotics courses', 'Upcoming live classes', 'Fee & Admission info', 'Verify certificate'];

    if (q.includes('fee') || q.includes('admission') || q.includes('enroll')) {
      reply = `Admissions are open across all ${locations.length} STEMkrit centers (${locations.map((l) => l.city).join(', ')})! Program fees range from ₹10,000 to ₹20,000 with easy installment plans. You can also apply coupon code **STEM20** at checkout for 20% off! Visit **/admission** to apply online.`;
    } else if (q.includes('live') || q.includes('meet') || q.includes('class')) {
      if (liveClasses.length) {
        reply = `Here are upcoming live sessions:\n${liveClasses
          .map((c) => `• **${c.title}** by ${c.instructorName} (${c.status.toUpperCase()})`)
          .join('\n')}\nOpen **/live-classes** to join immediately!`;
      } else {
        reply = 'No live sessions scheduled right now. Check **/live-classes** soon!';
      }
    } else if (q.includes('exam') || q.includes('test') || q.includes('quiz') || q.includes('paper')) {
      reply = `We currently have **${series.length} published Test Series** including ${series.map((s) => s.title).join(' & ')}. Attempt timed exams with instant scorecards & answer keys at **/test-series**!`;
    } else if (q.includes('certif') || q.includes('verify') || q.includes('qr')) {
      reply = 'Every STEMkrit course awards a verified certificate with a **unique ID and QR code** upon 100% completion! Verify any certificate instantly at **/verify** (try demo ID: `CERT-STM-202601`).';
    } else if (q.includes('center') || q.includes('location') || q.includes('noida') || q.includes('delhi') || q.includes('gurugram') || q.includes('lucknow')) {
      reply = `STEMkrit has **${locations.length} regional campuses**:\n${locations
        .map((l) => `• **${l.city}** (${l.state}) — ${l.phone}`)
        .join('\n')}\nView Google Maps & lab details at **/locations**.`;
    } else if (q.includes('parent')) {
      reply = 'Parents can track attendance, course progress, exam scores, and fee receipts anytime at **/parent-portal**! (Demo student: `student@stemkrit.com`, Access Code: `PAR-2026`).';
    } else {
      const matched = courses.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          q.split(' ').some((w) => w.length > 2 && (c.title.toLowerCase().includes(w) || c.category.toLowerCase().includes(w)))
      );
      const list = matched.length ? matched : courses.slice(0, 4);
      reply = `Here are the best STEMkrit courses matching your goal:\n${list
        .map((c) => `• **${c.title}** (${c.level} • ${c.isFree ? 'FREE' : `₹${c.price}`})`)
        .join('\n')}\nUse the Courses page (**/courses**) to filter by Free/Paid, Level & Category!`;
    }

    res.json({ reply, suggestions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
