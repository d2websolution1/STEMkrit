import { useEffect, useState } from 'react';
import { QrCode, Users, CheckCircle2, AlertTriangle, Clock, Plus, Edit3, Trash2, X, Search, Save } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';
import { useToast } from '../../context/ToastContext';

const HEATMAP = [
  { batch: 'MERN Batch A', vals: [94, 91, 88, 96, 92] },
  { batch: 'Robotics ATL-1', vals: [92, 95, 89, 90, 93] },
  { batch: 'Python & AI', vals: [62, 90, 88, 94, 91] },
  { batch: 'Data Science', vals: [91, 84, 79, 93, 90] },
  { batch: 'Digital Mktg', vals: [89, 92, 86, 58, 90] },
];

const CENTERS = ['Noida', 'Gurugram', 'Delhi', 'Lucknow'];
const STATUSES = ['present', 'late', 'absent', 'half_day', 'leave'];

const emptyForm = () => ({
  subjectType: 'student',
  userName: '',
  userEmail: '',
  center: 'Noida',
  batch: 'General',
  dateKey: new Date().toISOString().slice(0, 10),
  status: 'present',
  checkIn: '',
  checkOut: '',
  method: 'manual',
  notes: '',
});

export default function AdminAttendance() {
  const [data, setData] = useState({
    records: [],
    summary: { total: 0, presentCount: 0, lateCount: 0, absentCount: 0, rate: 0 },
  });
  const [subjectType, setSubjectType] = useState('All');
  const [search, setSearch] = useState('');
  const [qrInput, setQrInput] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const load = () => {
    const q = subjectType !== 'All' ? `?subjectType=${subjectType}` : '';
    api.get(`/erp/attendance${q}`).then((r) => setData(r.data));
  };

  useEffect(() => {
    load();
  }, [subjectType]);
  useRealtime(load, ['attendance']);

  const markQr = async (e) => {
    e.preventDefault();
    if (!qrInput.trim()) return;
    try {
      await api.post('/erp/attendance/mark', {
        userName: qrInput.trim(),
        subjectType: 'student',
        status: 'present',
        method: 'qr',
      });
      showToast(`QR Attendance marked for ${qrInput.trim()}!`);
      setQrInput('');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to mark QR attendance', 'error');
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm());
    setShowForm(true);
  };

  const openEdit = (rec) => {
    setEditingId(rec._id);
    setForm({
      subjectType: rec.subjectType || 'student',
      userName: rec.userName || '',
      userEmail: rec.userEmail || '',
      center: rec.center || 'Noida',
      batch: rec.batch || 'General',
      dateKey: rec.dateKey || new Date().toISOString().slice(0, 10),
      status: rec.status || 'present',
      checkIn: rec.checkIn || '',
      checkOut: rec.checkOut || '',
      method: rec.method || 'manual',
      notes: rec.notes || '',
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.userName.trim()) return;
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/erp/attendance/${editingId}`, form);
        showToast('Attendance record updated!');
      } else {
        await api.post('/erp/attendance/mark', form);
        showToast('Attendance record added!');
      }
      closeForm();
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save attendance', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (rec) => {
    if (!window.confirm(`Delete attendance record for "${rec.userName}" (${rec.dateKey})?`)) return;
    try {
      await api.delete(`/erp/attendance/${rec._id}`);
      showToast('Attendance record deleted!');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete record', 'error');
    }
  };

  const filteredRecords = data.records.filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (r.userName || '').toLowerCase().includes(q) ||
      (r.userEmail || '').toLowerCase().includes(q) ||
      (r.center || '').toLowerCase().includes(q) ||
      (r.batch || '').toLowerCase().includes(q)
    );
  });

  const statusBadge = (status) => {
    if (status === 'present') return 'bg-emerald-50 text-emerald-600';
    if (status === 'late') return 'bg-amber-50 text-amber-600';
    if (status === 'half_day') return 'bg-blue-50 text-[#0066FF]';
    if (status === 'leave') return 'bg-purple-50 text-purple-600';
    return 'bg-rose-50 text-rose-600';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#111827]">Attendance Dashboard</h1>
          <p className="text-xs text-slate-500">Live student, teacher &amp; staff attendance tracking + full Add / Edit / Delete control</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={markQr} className="flex gap-2 bg-white p-1.5 rounded-2xl border border-[#E8EEF7]">
            <input
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              placeholder="QR / Student Name check-in..."
              className="px-3 py-1.5 text-xs focus:outline-none w-44"
            />
            <button className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
              <QrCode className="w-3.5 h-3.5" /> Mark QR
            </button>
          </form>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-sm transition"
          >
            <Plus className="w-4 h-4" /> Add Attendance
          </button>
        </div>
      </div>

      {/* Add / Edit Attendance Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-card border border-[#E8EEF7] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-[#111827]">
              {editingId ? 'Edit Attendance Record' : 'Add New Attendance Record'}
            </h2>
            <button type="button" onClick={closeForm} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Type</label>
              <select
                value={form.subjectType}
                onChange={(e) => setForm({ ...form, subjectType: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="staff">Staff</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Full Name *</label>
              <input
                required
                placeholder="e.g. Aarav Sharma"
                value={form.userName}
                onChange={(e) => setForm({ ...form, userName: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Email</label>
              <input
                type="email"
                placeholder="user@stemkrit.com"
                value={form.userEmail}
                onChange={(e) => setForm({ ...form, userEmail: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Center</label>
              <select
                value={form.center}
                onChange={(e) => setForm({ ...form, center: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white"
              >
                {CENTERS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Batch / Class</label>
              <input
                placeholder="e.g. Evening Batch"
                value={form.batch}
                onChange={(e) => setForm({ ...form, batch: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Date</label>
              <input
                required
                type="date"
                value={form.dateKey}
                onChange={(e) => setForm({ ...form, dateKey: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white capitalize"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Method</label>
              <select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white capitalize"
              >
                <option value="manual">Manual</option>
                <option value="qr">QR</option>
                <option value="self">Self Punch</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Check In</label>
              <input
                placeholder="e.g. 09:30 AM"
                value={form.checkIn}
                onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Check Out</label>
              <input
                placeholder="e.g. 05:30 PM"
                value={form.checkOut}
                onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-bold text-slate-500 uppercase">Notes / Remarks</label>
              <input
                placeholder="Optional note..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeForm} className="px-4 py-2 rounded-xl border border-[#E8EEF7] text-xs font-bold text-slate-600 hover:bg-slate-50">
              Cancel
            </button>
            <button
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : editingId ? 'Update Record' : 'Save Attendance'}
            </button>
          </div>
        </form>
      )}

      {/* 4 KPI Cards (SchoolDeck Style) */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Today Attendance', val: `${data.summary.rate || 0}%`, color: 'text-emerald-600', icon: CheckCircle2 },
          { label: 'Present Records', val: data.summary.presentCount, color: 'text-[#0066FF]', icon: Users },
          { label: 'Absent Today', val: data.summary.absentCount, color: 'text-rose-500', icon: AlertTriangle },
          { label: 'Late Check-Ins', val: data.summary.lateCount, color: 'text-amber-500', icon: Clock },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl p-6 shadow-card border border-[#E8EEF7] text-center space-y-1">
            <div className="text-xs font-semibold text-slate-500">{k.label}</div>
            <div className={`text-4xl font-extrabold ${k.color}`}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Class Attendance Heatmap (SchoolDeck exact visual) */}
      <div className="bg-white rounded-3xl p-6 shadow-card border border-[#E8EEF7] space-y-4 overflow-x-auto">
        <h2 className="font-extrabold text-base text-[#111827]">Class &amp; Batch Attendance Heatmap</h2>
        <table className="w-full text-center text-xs font-bold">
          <thead>
            <tr className="text-slate-500 uppercase">
              <th className="p-3 text-left">Batch / Class</th>
              <th className="p-3">Mon</th>
              <th className="p-3">Tue</th>
              <th className="p-3">Wed</th>
              <th className="p-3">Thu</th>
              <th className="p-3">Fri</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white">
            {HEATMAP.map((row) => (
              <tr key={row.batch}>
                <td className="p-3 text-left text-[#111827] font-bold">{row.batch}</td>
                {row.vals.map((v, i) => (
                  <td
                    key={i}
                    className={`p-3 text-white ${
                      v >= 90 ? 'bg-emerald-600' : v >= 75 ? 'bg-emerald-400' : 'bg-rose-500'
                    }`}
                  >
                    {v}%
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Live Records Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {['All', 'student', 'teacher', 'staff'].map((tp) => (
              <button
                key={tp}
                onClick={() => setSubjectType(tp)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
                  subjectType === tp ? 'bg-[#0066FF] text-white' : 'bg-white border border-[#E8EEF7] text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tp}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, center, batch..."
              className="pl-8 pr-3 py-1.5 rounded-xl bg-white border border-[#E8EEF7] text-xs focus:outline-none focus:border-[#0066FF] w-56"
            />
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-card border border-[#E8EEF7] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Batch</th>
                <th className="p-4">Type</th>
                <th className="p-4">Date</th>
                <th className="p-4">Check In / Out</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.map((r) => (
                <tr key={r._id} className="hover:bg-slate-50/50">
                  <td className="p-4">
                    <div className="font-bold text-[#111827]">{r.userName}</div>
                    <div className="text-[11px] text-slate-400">{r.center}{r.userEmail ? ` • ${r.userEmail}` : ''}</div>
                  </td>
                  <td className="p-4 text-xs text-slate-600 font-medium">{r.batch || 'General'}</td>
                  <td className="p-4 text-xs capitalize font-semibold">{r.subjectType}</td>
                  <td className="p-4 text-xs font-medium">{r.dateKey}</td>
                  <td className="p-4 text-xs text-slate-600">{r.checkIn || '-'} / {r.checkOut || '-'}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${statusBadge(r.status)}`}>
                      {r.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => openEdit(r)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-[#0066FF] hover:bg-blue-100 text-xs font-bold transition"
                        title="Edit Attendance"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(r)}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition"
                        title="Delete Attendance"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-xs text-slate-400">
                    No attendance records found. Click &ldquo;Add Attendance&rdquo; to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
