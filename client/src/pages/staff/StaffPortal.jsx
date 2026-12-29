import { useEffect, useState } from 'react';
import { Clock, CheckCircle2, CalendarOff, Wallet, BookOpen } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useRealtime } from '../../hooks/useRealtime';

export function StaffDashboard() {
  const { user } = useAuth();
  const [att, setAtt] = useState({ records: [], rate: 100, todayRecord: null });
  const [tasks, setTasks] = useState([]);
  const [slips, setSlips] = useState([]);
  const { showToast } = useToast();

  const load = () => {
    api.get('/erp/attendance/my').then((r) => setAtt(r.data));
    api.get('/erp/tasks').then((r) => setTasks(r.data));
    api.get('/erp/payroll/my').then((r) => setSlips(r.data));
  };

  useEffect(() => { load(); }, []);
  useRealtime(load);

  const punch = async (action) => {
    await api.post('/erp/attendance/punch', { action });
    showToast(action === 'in' ? 'Punched IN successfully!' : 'Punched OUT! Working hours saved.');
    load();
  };

  const toggleTask = async (t) => {
    const next = t.status === 'completed' ? 'pending' : 'completed';
    await api.put(`/erp/tasks/${t._id}`, { status: next });
    showToast(`Task marked ${next}`);
    load();
  };

  const tr = att.todayRecord;

  return (
    <div className="space-y-6">
      {/* Punch In / Out Card (HRsync style) */}
      <div className="bg-white rounded-3xl p-6 shadow-card border border-[#E8EEF7] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-[#111827]">Today&apos;s Attendance &amp; Shift</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {tr ? `Checked In: ${tr.checkIn} ${tr.checkOut ? `• Checked Out: ${tr.checkOut} (${tr.workingHours} hrs)` : '• Shift in progress'}` : 'Not punched in yet today.'}
          </p>
        </div>
        <div className="flex gap-2">
          {!tr?.checkIn ? (
            <button onClick={() => punch('in')} className="px-6 py-3 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-md">
              <Clock className="w-4 h-4" /> Punch Check-In
            </button>
          ) : !tr?.checkOut ? (
            <button onClick={() => punch('out')} className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-md">
              <Clock className="w-4 h-4" /> Punch Check-Out
            </button>
          ) : (
            <span className="px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-extrabold inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Shift Completed
            </span>
          )}
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Attendance Rate', val: `${att.rate}%`, icon: Clock, color: 'bg-blue-50 text-[#0066FF]' },
          { label: 'Leave Balance', val: `${user?.leaveBalance ?? 12} Days`, icon: CalendarOff, color: 'bg-amber-50 text-amber-600' },
          { label: 'Assigned Tasks', val: tasks.length, icon: CheckCircle2, color: 'bg-indigo-50 text-indigo-600' },
          { label: 'Latest Net Salary', val: `₹${(slips[0]?.netSalary || 19000).toLocaleString('en-IN')}`, icon: Wallet, color: 'bg-emerald-50 text-emerald-600' },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl p-5 shadow-card border border-[#E8EEF7] flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${k.color}`}>
              <k.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">{k.label}</div>
              <div className="text-xl font-extrabold text-[#111827]">{k.val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Assigned Tasks Checklist (HRsync Style) */}
      <div className="bg-white rounded-3xl p-6 shadow-card border border-[#E8EEF7] space-y-4">
        <h2 className="font-extrabold text-base text-[#111827]">Assigned Daily Tasks</h2>
        <div className="space-y-2.5">
          {tasks.map((t) => (
            <div key={t._id} className="p-4 rounded-2xl bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={t.status === 'completed'}
                  onChange={() => toggleTask(t)}
                  className="w-4 h-4 accent-[#0066FF]"
                />
                <div>
                  <div className={`font-bold text-sm ${t.status === 'completed' ? 'line-through text-slate-400' : 'text-[#111827]'}`}>{t.title}</div>
                  <div className="text-xs text-slate-500">{t.description}</div>
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${t.priority === 'high' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-[#0066FF]'}`}>
                {t.priority}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StaffAttendanceHistory() {
  const [att, setAtt] = useState({ records: [], rate: 100 });
  useEffect(() => { api.get('/erp/attendance/my').then((r) => setAtt(r.data)); }, []);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#111827]">My Attendance History ({att.rate}%)</h1>
      <div className="bg-white rounded-2xl shadow-card border overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-4">Date</th><th className="p-4">Status</th><th className="p-4">Check In</th><th className="p-4">Check Out</th><th className="p-4">Hours</th></tr>
          </thead>
          <tbody className="divide-y">
            {att.records.map((r) => (
              <tr key={r._id}>
                <td className="p-4 font-bold">{r.dateKey}</td>
                <td className="p-4 text-xs font-bold uppercase text-[#0066FF]">{r.status}</td>
                <td className="p-4 text-xs">{r.checkIn || '-'}</td>
                <td className="p-4 text-xs">{r.checkOut || '-'}</td>
                <td className="p-4 text-xs">{r.workingHours || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StaffLibraryDesk() {
  const [books, setBooks] = useState([]);
  const { showToast } = useToast();
  const load = () => api.get('/erp/library').then((r) => setBooks(r.data));
  useEffect(() => { load(); }, []);

  const issue = async (id) => {
    const borrowerName = prompt('Enter Student/Borrower Name:');
    if (!borrowerName) return;
    await api.post(`/erp/library/${id}/issue`, { borrowerName });
    showToast(`Book issued to ${borrowerName}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#111827] flex items-center gap-2"><BookOpen className="w-6 h-6 text-[#0066FF]" /> Library Desk</h1>
      <div className="grid md:grid-cols-3 gap-5">
        {books.map((b) => (
          <div key={b._id} className="bg-white rounded-2xl p-5 shadow-card border space-y-2">
            <div className="text-xs font-bold text-[#0066FF]">{b.category} • {b.center}</div>
            <div className="font-extrabold text-sm">{b.title}</div>
            <div className="text-xs text-slate-500">By {b.author}</div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold">
              <span className="text-emerald-600">{b.availableCopies}/{b.totalCopies} Available</span>
              <button onClick={() => issue(b._id)} className="px-3 py-1 rounded-lg bg-[#0066FF] text-white">Issue</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
