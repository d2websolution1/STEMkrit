import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  Star,
  IndianRupee,
  CheckCircle2,
  Video,
  Download,
  Clock,
  Calendar,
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
      {/* Purple Hero Banner (Ref STEMkrit Teacher Panel + E-Teach) */}
      <div className="student-banner-gradient rounded-3xl p-7 text-white flex flex-wrap items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold">Welcome, {user?.name || 'Teacher'}! 👋</h1>
          <p className="text-sm text-brand-100">Create, Teach &amp; Inspire — Real-time Attendance &amp; Payroll Sync</p>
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
          </div>
        </div>
      </div>

      {/* 4 KPI Cards (E-Teach Style) */}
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

      {/* Upcoming Live Classes + Monthly Earnings */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-4">
          <h2 className="font-extrabold text-base text-[#16163B]">Upcoming Live Classes</h2>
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

export function TeacherAttendance() {
  const [students, setStudents] = useState([]);
  const [dateKey, setDateKey] = useState(new Date().toISOString().slice(0, 10));
  const [batch, setBatch] = useState('Evening Batch');
  const { showToast } = useToast();

  useEffect(() => {
    api.get('/erp/employees').catch(() => {});
    api.get('/lms/leaderboard').then((r) => setStudents(r.data));
  }, []);

  const mark = async (student, status) => {
    await api.post('/erp/attendance/mark', {
      userId: student._id,
      userName: student.name,
      subjectType: 'student',
      center: student.center || 'Noida',
      batch,
      dateKey,
      status,
    });
    showToast(`Marked ${student.name} as ${status.toUpperCase()}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-[#16163B]">Mark Student Attendance</h1>
        <div className="flex gap-2">
          <input type="date" value={dateKey} onChange={(e) => setDateKey(e.target.value)} className="px-3.5 py-2 rounded-xl border bg-white text-xs font-bold" />
          <select value={batch} onChange={(e) => setBatch(e.target.value)} className="px-3.5 py-2 rounded-xl border bg-white text-xs font-bold">
            {['Morning Batch', 'Evening Batch', 'Weekend Batch', 'Online Live'].map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
      </div>
      <div className="bg-white rounded-2xl shadow-card border overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-4">Student</th><th className="p-4">Center</th><th className="p-4">Mark Status</th></tr>
          </thead>
          <tbody className="divide-y">
            {students.map((s) => (
              <tr key={s._id}>
                <td className="p-4 font-bold">{s.name}</td>
                <td className="p-4 text-xs text-slate-500">{s.center}</td>
                <td className="p-4 flex gap-2">
                  <button onClick={() => mark(s, 'present')} className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-600 hover:text-white transition">Present</button>
                  <button onClick={() => mark(s, 'late')} className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-xs font-bold hover:bg-amber-500 hover:text-white transition">Late</button>
                  <button onClick={() => mark(s, 'absent')} className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-600 hover:text-white transition">Absent</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TeacherCourses() {
  const [courses, setCourses] = useState([]);
  useEffect(() => { api.get('/courses').then((r) => setCourses(r.data)); }, []);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">My Assigned Courses</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((c) => (
          <div key={c._id} className="bg-white rounded-2xl overflow-hidden shadow-card border">
            <img src={c.thumbnail} alt={c.title} className="w-full h-36 object-cover" />
            <div className="p-4 space-y-1">
              <div className="text-[11px] font-bold text-[#4F35D6]">{c.category}</div>
              <div className="font-bold text-sm">{c.title}</div>
              <div className="text-xs text-slate-500">{c.enrollmentsCount} Students • ₹{c.price}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TeacherSchedule() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get('/erp/timetable').then((r) => setItems(r.data)); }, []);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">Class Timetable</h1>
      <div className="grid md:grid-cols-3 gap-4">
        {items.map((t) => (
          <div key={t._id} className="bg-white rounded-2xl p-5 shadow-card border space-y-2">
            <div className="flex justify-between text-xs font-bold text-[#4F35D6]">
              <span>{t.dayOfWeek}</span><span>{t.room}</span>
            </div>
            <div className="font-extrabold text-sm text-[#16163B]">{t.title}</div>
            <div className="text-xs text-slate-500 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {t.startTime} – {t.endTime} • {t.center}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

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

export function EmployeeLeavesPage() {
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState({ leaveType: 'Casual', startDate: '', endDate: '', reason: '' });
  const { showToast } = useToast();
  const load = () => api.get('/erp/leaves/my').then((r) => setLeaves(r.data));
  useEffect(() => { load(); }, []);

  const apply = async (e) => {
    e.preventDefault();
    await api.post('/erp/leaves', form);
    showToast('Leave request submitted!');
    setForm({ leaveType: 'Casual', startDate: '', endDate: '', reason: '' });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">Leave Requests</h1>
      <form onSubmit={apply} className="bg-white rounded-2xl p-6 shadow-card border grid sm:grid-cols-3 gap-3">
        <select value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm">
          {['Casual', 'Sick', 'Annual', 'LWP'].map((t) => <option key={t}>{t}</option>)}
        </select>
        <input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input required type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input required placeholder="Reason for leave..." value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="sm:col-span-3 px-3.5 py-2.5 rounded-xl border text-sm" />
        <button className="sm:col-span-3 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Submit Leave Request</button>
      </form>
      <div className="space-y-2.5">
        {leaves.map((l) => (
          <div key={l._id} className="bg-white rounded-2xl p-4 shadow-card border flex justify-between items-center text-xs">
            <div>
              <div className="font-bold text-sm text-[#16163B]">{l.leaveType} Leave ({l.days} day(s))</div>
              <div className="text-slate-500">{l.reason}</div>
            </div>
            <span className={`px-3 py-1 rounded-full font-bold uppercase ${l.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : l.status === 'rejected' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'}`}>
              {l.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
