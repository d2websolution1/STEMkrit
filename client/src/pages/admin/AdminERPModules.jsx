import { useEffect, useState } from 'react';
import { Plus, Trash2, CheckCircle2, XCircle, Bus, BookOpen, Calendar } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

export function AdminLeaves() {
  const [leaves, setLeaves] = useState([]);
  const { showToast } = useToast();
  const load = () => api.get('/erp/leaves').then((r) => setLeaves(r.data));
  useEffect(() => { load(); }, []);

  const act = async (id, status) => {
    await api.put(`/erp/leaves/${id}/status`, { status });
    showToast(`Leave ${status}!`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#111827]">Leave Requests &amp; Approvals</h1>
      <div className="bg-white rounded-2xl shadow-card border overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-4">Employee</th><th className="p-4">Type &amp; Days</th><th className="p-4">Reason</th><th className="p-4">Status</th><th className="p-4">Action</th></tr>
          </thead>
          <tbody className="divide-y">
            {leaves.map((l) => (
              <tr key={l._id}>
                <td className="p-4"><div className="font-bold">{l.userName}</div><div className="text-xs text-slate-500 capitalize">{l.role} • {l.center}</div></td>
                <td className="p-4 text-xs font-bold">{l.leaveType} ({l.days}d)</td>
                <td className="p-4 text-xs text-slate-600">{l.reason}</td>
                <td className="p-4"><span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${l.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : l.status === 'rejected' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'}`}>{l.status}</span></td>
                <td className="p-4 flex gap-1.5">
                  <button onClick={() => act(l._id, 'approved')} className="p-2 rounded-lg bg-emerald-50 text-emerald-600"><CheckCircle2 className="w-4 h-4" /></button>
                  <button onClick={() => act(l._id, 'rejected')} className="p-2 rounded-lg bg-rose-50 text-rose-600"><XCircle className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminStaffManagement() {
  const [emps, setEmps] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', role: 'staff', designation: 'Lab Assistant', center: 'Noida', basicSalary: 15000, hra: 2500, allowances: 1500 });
  const { showToast } = useToast();
  const load = () => api.get('/erp/employees').then((r) => setEmps(r.data));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    await api.post('/erp/employees', form);
    showToast('Employee added! Default password: stemkrit123');
    setForm({ name: '', email: '', role: 'staff', designation: 'Lab Assistant', center: 'Noida', basicSalary: 15000, hra: 2500, allowances: 1500 });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#111827]">Staff, Teachers &amp; Role Management</h1>
      <form onSubmit={add} className="bg-white rounded-2xl p-6 shadow-card border grid sm:grid-cols-4 gap-3">
        <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm">
          {['teacher', 'staff', 'branch_admin', 'hr_manager', 'accountant'].map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <input placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input type="number" placeholder="Basic Salary" value={form.basicSalary} onChange={(e) => setForm({ ...form, basicSalary: Number(e.target.value) })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input type="number" placeholder="HRA" value={form.hra} onChange={(e) => setForm({ ...form, hra: Number(e.target.value) })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input type="number" placeholder="Allowances" value={form.allowances} onChange={(e) => setForm({ ...form, allowances: Number(e.target.value) })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <button className="py-2.5 rounded-xl bg-[#0066FF] text-white text-xs font-bold inline-flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Add Employee</button>
      </form>
      <div className="bg-white rounded-2xl shadow-card border overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-4">Name</th><th className="p-4">Role</th><th className="p-4">Center</th><th className="p-4">Monthly Package</th></tr>
          </thead>
          <tbody className="divide-y">
            {emps.map((e) => (
              <tr key={e._id}>
                <td className="p-4"><div className="font-bold">{e.name}</div><div className="text-xs text-slate-500">{e.email}</div></td>
                <td className="p-4"><span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0066FF] text-xs font-bold uppercase">{e.role}</span></td>
                <td className="p-4 text-xs">{e.center}</td>
                <td className="p-4 font-bold text-emerald-600">₹{((e.basicSalary || 0) + (e.hra || 0) + (e.conveyance || 0) + (e.allowances || 0)).toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminERPOperations() {
  const [timetable, setTimetable] = useState([]);
  const [transport, setTransport] = useState([]);
  const [books, setBooks] = useState([]);
  const [tab, setTab] = useState('timetable');
  const { showToast } = useToast();

  const load = () => {
    api.get('/erp/timetable').then((r) => setTimetable(r.data));
    api.get('/erp/transport').then((r) => setTransport(r.data));
    api.get('/erp/library').then((r) => setBooks(r.data));
  };
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-[#111827]">Timetable, Transport &amp; Library</h1>
        <div className="inline-flex bg-white p-1 rounded-xl border border-[#E8EEF7] gap-1">
          {[
            { id: 'timetable', label: 'Timetable', icon: Calendar },
            { id: 'transport', label: 'Transport', icon: Bus },
            { id: 'library', label: 'Library', icon: BookOpen },
          ].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold ${tab === t.id ? 'bg-[#0066FF] text-white' : 'text-slate-600'}`}>
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'timetable' && (
        <div className="grid md:grid-cols-3 gap-4">
          {timetable.map((t) => (
            <div key={t._id} className="bg-white rounded-2xl p-5 shadow-card border space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-[#0066FF]">
                <span>{t.dayOfWeek} • {t.room}</span>
                <button onClick={async () => { await api.delete(`/erp/timetable/${t._id}`); showToast('Deleted'); load(); }} className="text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
              <div className="font-extrabold text-sm">{t.title}</div>
              <div className="text-xs text-slate-500">{t.teacherName} • {t.startTime} – {t.endTime}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'transport' && (
        <div className="grid md:grid-cols-2 gap-4">
          {transport.map((v) => (
            <div key={v._id} className="bg-white rounded-2xl p-5 shadow-card border flex justify-between items-center">
              <div>
                <div className="font-mono text-xs font-bold text-[#0066FF]">{v.vehicleNumber} • {v.center}</div>
                <div className="font-extrabold text-sm">{v.routeName}</div>
                <div className="text-xs text-slate-500">Driver: {v.driverName} ({v.driverPhone}) • {v.studentsCount}/{v.capacity} Seats</div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold uppercase">{v.status}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'library' && (
        <div className="grid md:grid-cols-3 gap-4">
          {books.map((b) => (
            <div key={b._id} className="bg-white rounded-2xl p-5 shadow-card border space-y-1.5">
              <div className="text-xs font-bold text-[#0066FF]">{b.category} • {b.center}</div>
              <div className="font-extrabold text-sm">{b.title}</div>
              <div className="text-xs text-slate-500">{b.author}</div>
              <div className="text-xs font-bold text-emerald-600 pt-1">{b.availableCopies}/{b.totalCopies} Copies Available</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
