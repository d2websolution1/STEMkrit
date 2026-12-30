import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  Star,
  IndianRupee,
  Video,
  Download,
  Clock,
  Calendar,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  X,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useRealtime } from '../../hooks/useRealtime';
import SalarySlipModal from '../../components/SalarySlipModal';

export function TeacherDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [liveClasses, setLiveClasses] = useState([]);
  const [slips, setSlips] = useState([]);
  const [todayRec, setTodayRec] = useState(null);
  const { showToast } = useToast();

  const load = () => {
    api.get('/courses').then((r) => setCourses(r.data));
    api.get('/live-classes').then((r) => setLiveClasses(r.data.slice(0, 3)));
    api.get('/erp/payroll/my').then((r) => setSlips(r.data));
    api.get('/erp/attendance/my').then((r) => setTodayRec(r.data.todayRecord));
  };

  useEffect(() => { load(); }, []);
  useRealtime(load);

  const punch = async (action) => {
    await api.post('/erp/attendance/punch', { action });
    showToast(action === 'in' ? 'Checked in for today!' : 'Checked out successfully!');
    load();
  };

  const totalStudents = courses.reduce((s, c) => s + (c.enrollmentsCount || 0), 0);
  const latestNet = slips[0]?.netSalary || (user?.basicSalary || 20000) + (user?.hra || 3000) + (user?.allowances || 2000);

  return (
    <div className="space-y-6">
      <div className="student-banner-gradient rounded-3xl p-7 text-white flex flex-wrap items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold">Welcome, {user?.name || 'Teacher'}! 👋</h1>
          <p className="text-sm text-brand-100">Create, Teach &amp; Inspire — Full Add/Edit/Delete real-time controls</p>
          <div className="flex flex-wrap gap-2 pt-2">
            {!todayRec?.checkIn ? (
              <button onClick={() => punch('in')} className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> Punch Check-In
              </button>
            ) : !todayRec?.checkOut ? (
              <button onClick={() => punch('out')} className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> Check-Out (In: {todayRec.checkIn})
              </button>
            ) : (
              <span className="px-4 py-2 rounded-xl bg-white/20 text-xs font-bold">
                ✓ Attendance Done ({todayRec.checkIn} – {todayRec.checkOut})
              </span>
            )}
            <Link to="/teacher/attendance" className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold">
              Mark Student Attendance →
            </Link>
            <Link to="/teacher/courses" className="px-4 py-2 rounded-xl bg-white text-[#4F35D6] text-xs font-bold">
              + Manage Courses
            </Link>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: 'My Courses', val: courses.length, icon: BookOpen, color: 'bg-brand-50 text-[#4F35D6]' },
          { label: 'Total Enrollments', val: totalStudents.toLocaleString('en-IN'), icon: Users, color: 'bg-blue-50 text-blue-600' },
          { label: 'Latest Net Salary', val: `₹${latestNet.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Average Rating', val: '4.8/5', icon: Star, color: 'bg-amber-50 text-amber-500' },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 card-pro flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${k.color}`}>
              <k.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">{k.label}</div>
              <div className="text-2xl font-extrabold text-[#16163B]">{k.val}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-[#16163B]">Upcoming Live Classes</h2>
            <Link to="/teacher/live-classes" className="text-xs font-bold text-[#4F35D6] hover:underline">Manage All →</Link>
          </div>
          <div className="space-y-3">
            {liveClasses.map((lc) => (
              <div key={lc._id} className="p-4 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-[#16163B]">{lc.title}</div>
                  <div className="text-xs text-slate-500">{new Date(lc.scheduledAt).toLocaleString()}</div>
                </div>
                <a href={lc.meetLink} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold inline-flex items-center gap-1">
                  <Video className="w-3.5 h-3.5" /> Start
                </a>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-4">
          <h2 className="font-extrabold text-base text-[#16163B]">Your Earnings Summary</h2>
          <div className="bg-brand-50 rounded-2xl p-5 space-y-2 text-xs">
            <div className="flex justify-between"><span>Basic Salary</span><strong>₹{(user?.basicSalary || 20000).toLocaleString('en-IN')}</strong></div>
            <div className="flex justify-between"><span>HRA</span><strong>₹{(user?.hra || 3000).toLocaleString('en-IN')}</strong></div>
            <div className="flex justify-between"><span>Allowances</span><strong>₹{(user?.allowances || 2000).toLocaleString('en-IN')}</strong></div>
            <div className="flex justify-between pt-2 border-t border-brand-200 font-extrabold text-sm text-[#4F35D6]">
              <span>Monthly Net</span><span>₹{latestNet.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <Link to="/teacher/salary" className="block text-center py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
            View &amp; Download Salary Slips
          </Link>
        </div>
      </div>
    </div>
  );
}

// --- FULL CRUD ATTENDANCE PAGE ---
export function TeacherAttendance() {
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [dateKey, setDateKey] = useState(new Date().toISOString().slice(0, 10));
  const [batch, setBatch] = useState('Evening Batch');
  const [showAdd, setShowAdd] = useState(false);
  const [editingRec, setEditingRec] = useState(null);
  const [form, setForm] = useState({
    userName: '',
    userEmail: '',
    center: 'Noida',
    batch: 'Evening Batch',
    dateKey: new Date().toISOString().slice(0, 10),
    status: 'present',
    notes: '',
  });
  const { showToast } = useToast();

  const load = async () => {
    const [stRes, recRes] = await Promise.all([
      api.get('/erp/students').catch(() => ({ data: [] })),
      api.get(`/erp/attendance?subjectType=student`).catch(() => ({ data: { records: [] } })),
    ]);
    setStudents(stRes.data || []);
    setRecords(recRes.data?.records || []);
  };

  useEffect(() => { load(); }, []);
  useRealtime(load, ['attendance', 'users']);

  const statusFor = (student) => {
    const found = records.find(
      (r) =>
        r.dateKey === dateKey &&
        ((r.userEmail && student.email && r.userEmail.toLowerCase() === student.email.toLowerCase()) ||
          r.userName.toLowerCase() === student.name.toLowerCase())
    );
    return found?.status || '';
  };

  const mark = async (student, status) => {
    await api.post('/erp/attendance/mark', {
      userId: student._id,
      userName: student.name,
      userEmail: student.email || '',
      subjectType: 'student',
      center: student.center || 'Noida',
      batch,
      dateKey,
      status,
    });
    showToast(`Marked ${student.name} as ${status.toUpperCase()}`);
    load();
  };

  const markAllPresent = async () => {
    for (const s of students) {
      await api.post('/erp/attendance/mark', {
        userId: s._id,
        userName: s.name,
        userEmail: s.email || '',
        subjectType: 'student',
        center: s.center || 'Noida',
        batch,
        dateKey,
        status: 'present',
      });
    }
    showToast('All students marked PRESENT!');
    load();
  };

  const saveForm = async (e) => {
    e.preventDefault();
    if (editingRec) {
      await api.put(`/erp/attendance/${editingRec._id}`, form);
      showToast('Attendance record updated!');
    } else {
      await api.post('/erp/attendance/mark', { ...form, subjectType: 'student' });
      showToast('Attendance entry added!');
    }
    setShowAdd(false);
    setEditingRec(null);
    setForm({ userName: '', userEmail: '', center: 'Noida', batch, dateKey, status: 'present', notes: '' });
    load();
  };

  const editRecord = (rec) => {
    setEditingRec(rec);
    setForm({
      userName: rec.userName || '',
      userEmail: rec.userEmail || '',
      center: rec.center || 'Noida',
      batch: rec.batch || 'Evening Batch',
      dateKey: rec.dateKey || dateKey,
      status: rec.status || 'present',
      notes: rec.notes || '',
    });
    setShowAdd(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteRecord = async (id) => {
    if (!confirm('Delete this attendance record?')) return;
    await api.delete(`/erp/attendance/${id}`);
    showToast('Attendance record deleted');
    load();
  };

  const filteredDateRecords = records.filter((r) => !dateKey || r.dateKey === dateKey);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#16163B]">Mark Student Attendance</h1>
          <p className="text-xs text-slate-500">Add, mark, edit &amp; delete daily attendance records in real time</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" value={dateKey} onChange={(e) => setDateKey(e.target.value)} className="px-3 py-2 rounded-xl border bg-white text-xs font-bold" />
          <select value={batch} onChange={(e) => setBatch(e.target.value)} className="px-3 py-2 rounded-xl border bg-white text-xs font-bold">
            {['Morning Batch', 'Evening Batch', 'Weekend Batch', 'Online Live'].map((b) => <option key={b}>{b}</option>)}
          </select>
          <button onClick={markAllPresent} className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5" /> Mark All Present
          </button>
          <button
            onClick={() => {
              setEditingRec(null);
              setForm({ userName: '', userEmail: '', center: 'Noida', batch, dateKey, status: 'present', notes: '' });
              setShowAdd((s) => !s);
            }}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold shadow-soft"
          >
            <Plus className="w-4 h-4" /> Add Attendance
          </button>
        </div>
      </div>

      {/* Add / Edit Manual Attendance Form */}
      {showAdd && (
        <form onSubmit={saveForm} className="bg-white rounded-3xl p-6 shadow-card border border-brand-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-sm text-[#16163B]">{editingRec ? 'Edit Attendance Record' : 'Add Custom Attendance Entry'}</h2>
            <button type="button" onClick={() => setShowAdd(false)}><X className="w-4 h-4 text-slate-400" /></button>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <input required placeholder="Student Name *" value={form.userName} onChange={(e) => setForm({ ...form, userName: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
            <input type="email" placeholder="Student Email (optional)" value={form.userEmail} onChange={(e) => setForm({ ...form, userEmail: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
            <select value={form.center} onChange={(e) => setForm({ ...form, center: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm">
              {['Noida', 'Gurugram', 'Delhi', 'Lucknow'].map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm">
              {['Morning Batch', 'Evening Batch', 'Weekend Batch', 'Online Live'].map((b) => <option key={b}>{b}</option>)}
            </select>
            <input required type="date" value={form.dateKey} onChange={(e) => setForm({ ...form, dateKey: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm">
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
              <option value="leave">Leave</option>
            </select>
            <input placeholder="Notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="sm:col-span-3 px-3.5 py-2.5 rounded-xl border text-sm" />
          </div>
          <div className="flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">{editingRec ? 'Update Record' : 'Save Attendance'}</button>
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
          </div>
        </form>
      )}

      {/* Quick Mark Grid */}
      <div className="bg-white rounded-2xl shadow-card border overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-4">Student</th><th className="p-4">Center</th><th className="p-4">Mark Status ({dateKey})</th></tr>
          </thead>
          <tbody className="divide-y">
            {students.map((s) => {
              const cur = statusFor(s);
              return (
                <tr key={s._id}>
                  <td className="p-4">
                    <div className="font-bold text-[#16163B]">{s.name}</div>
                    <div className="text-[11px] text-slate-400">{s.email}</div>
                  </td>
                  <td className="p-4 text-xs text-slate-500">{s.center}</td>
                  <td className="p-4 flex gap-2">
                    <button
                      onClick={() => mark(s, 'present')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${cur === 'present' ? 'bg-emerald-600 text-white shadow' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white'}`}
                    >
                      Present
                    </button>
                    <button
                      onClick={() => mark(s, 'late')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${cur === 'late' ? 'bg-amber-500 text-white shadow' : 'bg-amber-50 text-amber-700 hover:bg-amber-500 hover:text-white'}`}
                    >
                      Late
                    </button>
                    <button
                      onClick={() => mark(s, 'absent')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${cur === 'absent' ? 'bg-rose-600 text-white shadow' : 'bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white'}`}
                    >
                      Absent
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Saved Attendance History (Edit / Delete) */}
      <div className="space-y-3">
        <h2 className="font-extrabold text-base text-[#16163B]">
          Saved Attendance Records ({filteredDateRecords.length} on {dateKey} • {records.length} Total)
        </h2>
        <div className="bg-white rounded-2xl shadow-card border overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="p-4">Student</th><th className="p-4">Date</th><th className="p-4">Batch / Center</th><th className="p-4">Status</th><th className="p-4">Actions</th></tr>
            </thead>
            <tbody className="divide-y">
              {records.map((r) => (
                <tr key={r._id}>
                  <td className="p-4 font-bold">{r.userName}</td>
                  <td className="p-4 text-xs">{r.dateKey}</td>
                  <td className="p-4 text-xs text-slate-500">{r.batch} • {r.center}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${r.status === 'present' ? 'bg-emerald-50 text-emerald-600' : r.status === 'late' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="p-4 flex gap-1.5">
                    <button onClick={() => editRecord(r)} className="p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-brand-50 hover:text-[#4F35D6]" title="Edit"><Edit3 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => deleteRecord(r._id)} className="p-2 rounded-lg bg-rose-50 text-rose-600" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// --- FULL CRUD TEACHER COURSES PAGE ---
export function TeacherCourses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [lectureCourse, setLectureCourse] = useState(null);
  const [lectureForm, setLectureForm] = useState({ moduleTitle: 'Module 1', title: '', duration: '15:00', videoUrl: '' });
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    description: '',
    category: 'Web Development',
    level: 'Beginner',
    price: 999,
    originalPrice: 1999,
    instructorName: user?.name || 'Amit Sharma',
    duration: '8 Weeks',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
  });
  const { showToast } = useToast();

  const load = () => api.get('/courses').then((r) => setCourses(r.data));
  useEffect(() => { load(); }, []);
  useRealtime(load, ['courses']);

  const saveCourse = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/courses/${editingId}`, form);
      showToast('Course updated!');
    } else {
      await api.post('/courses', form);
      showToast('New course created!');
    }
    setShowForm(false);
    setEditingId(null);
    load();
  };

  const addLecture = async (e) => {
    e.preventDefault();
    await api.post(`/courses/${lectureCourse._id}/lectures`, lectureForm);
    showToast('Video lecture added!');
    setLectureCourse(null);
    setLectureForm({ moduleTitle: 'Module 1', title: '', duration: '15:00', videoUrl: '' });
    load();
  };

  const delCourse = async (id) => {
    if (!confirm('Delete this course?')) return;
    await api.delete(`/courses/${id}`);
    showToast('Course deleted');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#16163B]">My Assigned Courses ({courses.length})</h1>
          <p className="text-xs text-slate-500">Add, edit, delete courses &amp; upload video lectures directly</p>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setForm({
              title: '',
              subtitle: '',
              description: '',
              category: 'Web Development',
              level: 'Beginner',
              price: 999,
              originalPrice: 1999,
              instructorName: user?.name || 'Amit Sharma',
              duration: '8 Weeks',
              thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
            });
            setShowForm((s) => !s);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold shadow-soft"
        >
          <Plus className="w-4 h-4" /> Add Course
        </button>
      </div>

      {showForm && (
        <form onSubmit={saveCourse} className="bg-white rounded-3xl p-6 shadow-card border border-brand-200 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="font-bold text-sm">{editingId ? 'Edit Course' : 'Add New Course'}</h2>
            <button type="button" onClick={() => setShowForm(false)}><X className="w-4 h-4 text-slate-400" /></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input required placeholder="Course Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm">
              {['Web Development', 'Data Science', 'Robotics & IoT', 'AI & Machine Learning', 'Digital Marketing'].map((c) => <option key={c}>{c}</option>)}
            </select>
            <input required placeholder="Short Subtitle *" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" required placeholder="Price ₹" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
              <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm">
                <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
              </select>
            </div>
            <input placeholder="Thumbnail Image URL" value={form.thumbnail} onChange={(e) => setForm({ ...form, thumbnail: e.target.value })} className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border text-sm" />
          </div>
          <textarea required rows={2} placeholder="Course Description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          <div className="flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">{editingId ? 'Update Course' : 'Create Course'}</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
          </div>
        </form>
      )}

      {lectureCourse && (
        <form onSubmit={addLecture} className="bg-brand-50 rounded-2xl p-5 border border-brand-200 space-y-3">
          <div className="font-bold text-sm text-[#16163B]">Add Video Lecture to: {lectureCourse.title}</div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input required placeholder="Module Title" value={lectureForm.moduleTitle} onChange={(e) => setLectureForm({ ...lectureForm, moduleTitle: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border text-sm" />
            <input required placeholder="Lecture Title" value={lectureForm.title} onChange={(e) => setLectureForm({ ...lectureForm, title: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border text-sm" />
            <input placeholder="Duration (e.g. 14:30)" value={lectureForm.duration} onChange={(e) => setLectureForm({ ...lectureForm, duration: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border text-sm" />
            <input placeholder="Video URL (.mp4)" value={lectureForm.videoUrl} onChange={(e) => setLectureForm({ ...lectureForm, videoUrl: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border text-sm" />
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Upload Lecture</button>
            <button type="button" onClick={() => setLectureCourse(null)} className="px-4 py-2 rounded-xl bg-white text-xs font-bold">Close</button>
          </div>
        </form>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((c) => (
          <div key={c._id} className="bg-white rounded-2xl overflow-hidden shadow-card border flex flex-col justify-between">
            <div>
              <img src={c.thumbnail} alt={c.title} className="w-full h-36 object-cover" />
              <div className="p-4 space-y-1">
                <div className="text-[11px] font-bold text-[#4F35D6]">{c.category} • {c.level}</div>
                <div className="font-bold text-sm">{c.title}</div>
                <div className="text-xs text-slate-500">{c.enrollmentsCount} Students • ₹{c.price}</div>
              </div>
            </div>
            <div className="px-4 py-3 border-t flex items-center justify-between gap-2">
              <button onClick={() => setLectureCourse(c)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-50 text-[#4F35D6] text-[11px] font-bold">
                <Video className="w-3.5 h-3.5" /> + Lecture
              </button>
              <div className="flex gap-1.5">
                <button
                  onClick={() => {
                    setEditingId(c._id);
                    setForm({
                      title: c.title,
                      subtitle: c.subtitle,
                      description: c.description,
                      category: c.category,
                      level: c.level,
                      price: c.price,
                      originalPrice: c.originalPrice,
                      instructorName: c.instructorName,
                      duration: c.duration,
                      thumbnail: c.thumbnail,
                    });
                    setShowForm(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-brand-50 hover:text-[#4F35D6]"
                  title="Edit"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => delCourse(c._id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600" title="Delete">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- FULL CRUD TIMETABLE / SCHEDULE ---
export function TeacherSchedule() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    subject: 'Web Development',
    teacherName: user?.name || 'Amit Sharma',
    batch: 'Evening Batch',
    center: 'Noida',
    dayOfWeek: 'Mon',
    startTime: '05:00 PM',
    endTime: '06:30 PM',
    room: 'ATL Lab 1',
  });
  const { showToast } = useToast();

  const load = () => api.get('/erp/timetable').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);
  useRealtime(load, ['timetable']);

  const save = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/erp/timetable/${editingId}`, form);
      showToast('Schedule updated!');
    } else {
      await api.post('/erp/timetable', form);
      showToast('New class slot added!');
    }
    setShowForm(false);
    setEditingId(null);
    load();
  };

  const del = async (id) => {
    if (!confirm('Delete this class slot?')) return;
    await api.delete(`/erp/timetable/${id}`);
    showToast('Schedule deleted');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-[#16163B]">Class Timetable ({items.length})</h1>
        <button
          onClick={() => {
            setEditingId(null);
            setShowForm((s) => !s);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold shadow-soft"
        >
          <Plus className="w-4 h-4" /> Add Class Slot
        </button>
      </div>

      {showForm && (
        <form onSubmit={save} className="bg-white rounded-2xl p-6 shadow-card border border-brand-200 grid sm:grid-cols-3 gap-3">
          <input required placeholder="Topic / Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
          <input required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
          <select value={form.dayOfWeek} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <option key={d}>{d}</option>)}
          </select>
          <input placeholder="Start Time (05:00 PM)" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
          <input placeholder="End Time (06:30 PM)" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
          <input placeholder="Room / Lab" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
          <select value={form.center} onChange={(e) => setForm({ ...form, center: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm">
            {['Noida', 'Gurugram', 'Delhi', 'Lucknow'].map((c) => <option key={c}>{c}</option>)}
          </select>
          <input placeholder="Batch" value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
          <button className="py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">{editingId ? 'Update Slot' : 'Save Slot'}</button>
        </form>
      )}

      <div className="grid md:grid-cols-3 gap-4">
        {items.map((t) => (
          <div key={t._id} className="bg-white rounded-2xl p-5 shadow-card border space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-[#4F35D6]">
              <span>{t.dayOfWeek} • {t.room}</span>
              <div className="flex gap-1">
                <button
                  onClick={() => {
                    setEditingId(t._id);
                    setForm({
                      title: t.title,
                      subject: t.subject,
                      teacherName: t.teacherName,
                      batch: t.batch,
                      center: t.center,
                      dayOfWeek: t.dayOfWeek,
                      startTime: t.startTime,
                      endTime: t.endTime,
                      room: t.room,
                    });
                    setShowForm(true);
                  }}
                  className="p-1.5 rounded-lg bg-slate-100 text-slate-600"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => del(t._id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="font-extrabold text-sm text-[#16163B]">{t.title}</div>
            <div className="text-xs text-slate-500 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {t.startTime} – {t.endTime} • {t.center}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- SALARY & SLIPS ---
export function EmployeeSalaryPage() {
  const [slips, setSlips] = useState([]);
  const [activeSlip, setActiveSlip] = useState(null);
  useEffect(() => { api.get('/erp/payroll/my').then((r) => setSlips(r.data)); }, []);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">My Salary &amp; Payslips</h1>
      <div className="bg-white rounded-2xl shadow-card border overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-4">Slip #</th><th className="p-4">Month</th><th className="p-4">Gross</th><th className="p-4">Deductions</th><th className="p-4">Net Salary</th><th className="p-4">Status</th><th className="p-4">PDF</th></tr>
          </thead>
          <tbody className="divide-y">
            {slips.map((s) => (
              <tr key={s._id}>
                <td className="p-4 font-mono text-xs font-bold text-[#4F35D6]">{s.slipNumber}</td>
                <td className="p-4 font-bold">{s.monthLabel}</td>
                <td className="p-4 text-xs">₹{s.grossEarnings.toLocaleString('en-IN')}</td>
                <td className="p-4 text-xs text-rose-600">-₹{s.totalDeductions.toLocaleString('en-IN')}</td>
                <td className="p-4 font-extrabold text-emerald-600">₹{s.netSalary.toLocaleString('en-IN')}</td>
                <td className="p-4 text-xs font-bold uppercase text-[#4F35D6]">{s.status}</td>
                <td className="p-4">
                  <button onClick={() => setActiveSlip(s)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#4F35D6] text-white text-xs font-bold">
                    <Download className="w-3.5 h-3.5" /> Download PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SalarySlipModal slip={activeSlip} onClose={() => setActiveSlip(null)} />
    </div>
  );
}

// --- FULL CRUD LEAVE REQUESTS ---
export function EmployeeLeavesPage() {
  const [leaves, setLeaves] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ leaveType: 'Casual', startDate: '', endDate: '', reason: '' });
  const { showToast } = useToast();
  const load = () => api.get('/erp/leaves/my').then((r) => setLeaves(r.data));
  useEffect(() => { load(); }, []);
  useRealtime(load, ['leaves']);

  const save = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/erp/leaves/${editingId}`, form);
      showToast('Leave request updated!');
    } else {
      await api.post('/erp/leaves', form);
      showToast('Leave request submitted!');
    }
    setEditingId(null);
    setForm({ leaveType: 'Casual', startDate: '', endDate: '', reason: '' });
    load();
  };

  const del = async (id) => {
    if (!confirm('Cancel/delete this leave request?')) return;
    await api.delete(`/erp/leaves/${id}`);
    showToast('Leave request removed');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">Leave Requests</h1>
      <form onSubmit={save} className="bg-white rounded-2xl p-6 shadow-card border grid sm:grid-cols-3 gap-3">
        <select value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm">
          {['Casual', 'Sick', 'Annual', 'LWP'].map((t) => <option key={t}>{t}</option>)}
        </select>
        <input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input required type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input required placeholder="Reason for leave..." value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="sm:col-span-3 px-3.5 py-2.5 rounded-xl border text-sm" />
        <div className="sm:col-span-3 flex gap-2">
          <button className="flex-1 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">{editingId ? 'Update Leave Request' : 'Submit Leave Request'}</button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm({ leaveType: 'Casual', startDate: '', endDate: '', reason: '' }); }} className="px-4 py-2.5 rounded-xl border text-xs font-bold">
              Cancel
            </button>
          )}
        </div>
      </form>
      <div className="space-y-2.5">
        {leaves.map((l) => (
          <div key={l._id} className="bg-white rounded-2xl p-4 shadow-card border flex flex-wrap justify-between items-center gap-3 text-xs">
            <div>
              <div className="font-bold text-sm text-[#16163B]">{l.leaveType} Leave ({l.days} day(s))</div>
              <div className="text-slate-500">{new Date(l.startDate).toLocaleDateString()} – {new Date(l.endDate).toLocaleDateString()} • {l.reason}</div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full font-bold uppercase ${l.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : l.status === 'rejected' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'}`}>
                {l.status}
              </span>
              {l.status === 'pending' && (
                <>
                  <button
                    onClick={() => {
                      setEditingId(l._id);
                      setForm({
                        leaveType: l.leaveType,
                        startDate: new Date(l.startDate).toISOString().slice(0, 10),
                        endDate: new Date(l.endDate).toISOString().slice(0, 10),
                        reason: l.reason,
                      });
                    }}
                    className="p-1.5 rounded-lg bg-slate-100 text-slate-600"
                    title="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => del(l._id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600" title="Delete">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
