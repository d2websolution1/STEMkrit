import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, CheckCircle2, XCircle, Bus, BookOpen, Calendar, X, Save, BookMarked } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { useRealtime } from '../../hooks/useRealtime';

const CENTERS = ['Noida', 'Gurugram', 'Delhi', 'Lucknow'];
const ROLES = ['teacher', 'staff', 'branch_admin', 'hr_manager', 'accountant'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const todayISO = () => new Date().toISOString().slice(0, 10);

/* ===================== LEAVES ===================== */
const emptyLeave = () => ({
  userName: '',
  userEmail: '',
  role: 'teacher',
  center: 'Noida',
  leaveType: 'Casual',
  startDate: todayISO(),
  endDate: todayISO(),
  reason: '',
  status: 'pending',
});

export function AdminLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyLeave());
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const load = () => api.get('/erp/leaves').then((r) => setLeaves(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['leaves']);

  const act = async (id, status) => {
    try {
      await api.put(`/erp/leaves/${id}/status`, { status });
      showToast(`Leave ${status}!`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyLeave());
    setShowForm(true);
  };

  const openEdit = (l) => {
    setEditingId(l._id);
    setForm({
      userName: l.userName || '',
      userEmail: l.userEmail || '',
      role: l.role || 'staff',
      center: l.center || 'Noida',
      leaveType: l.leaveType || 'Casual',
      startDate: l.startDate ? new Date(l.startDate).toISOString().slice(0, 10) : todayISO(),
      endDate: l.endDate ? new Date(l.endDate).toISOString().slice(0, 10) : todayISO(),
      reason: l.reason || '',
      status: l.status || 'pending',
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyLeave());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/erp/leaves/${editingId}`, form);
        showToast('Leave request updated!');
      } else {
        await api.post('/erp/leaves', form);
        showToast('Leave entry added!');
      }
      closeForm();
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save leave', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (l) => {
    if (!window.confirm(`Delete leave request for "${l.userName}"?`)) return;
    try {
      await api.delete(`/erp/leaves/${l._id}`);
      showToast('Leave request deleted!');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete leave', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#111827]">Leave Requests &amp; Approvals</h1>
          <p className="text-xs text-slate-500">Add, edit, approve, reject or delete teacher &amp; staff leave records</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Leave
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-card border border-[#E8EEF7] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-[#111827]">
              {editingId ? 'Edit Leave Request' : 'Add Leave Request'}
            </h2>
            <button type="button" onClick={closeForm} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input required placeholder="Employee Name *" value={form.userName} onChange={(e) => setForm({ ...form, userName: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
            <input required type="email" placeholder="Employee Email *" value={form.userEmail} onChange={(e) => setForm({ ...form, userEmail: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white capitalize">
              {ROLES.map((r) => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
            </select>
            <select value={form.center} onChange={(e) => setForm({ ...form, center: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white">
              {CENTERS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white">
              {['Casual', 'Sick', 'Annual', 'LWP'].map((t) => <option key={t} value={t}>{t} Leave</option>)}
            </select>
            <input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
            <input required type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white capitalize">
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            <input required placeholder="Reason for leave *" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="sm:col-span-2 lg:col-span-4 px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={closeForm} className="px-4 py-2 rounded-xl border border-[#E8EEF7] text-xs font-bold text-slate-600">Cancel</button>
            <button disabled={saving} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold disabled:opacity-60">
              <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : editingId ? 'Update Leave' : 'Save Leave'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-card border border-[#E8EEF7] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">Employee</th>
              <th className="p-4">Type &amp; Days</th>
              <th className="p-4">Dates</th>
              <th className="p-4">Reason</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leaves.map((l) => (
              <tr key={l._id} className="hover:bg-slate-50/50">
                <td className="p-4">
                  <div className="font-bold text-[#111827]">{l.userName}</div>
                  <div className="text-xs text-slate-500 capitalize">{l.role} • {l.center}</div>
                </td>
                <td className="p-4 text-xs font-bold">{l.leaveType} ({l.days}d)</td>
                <td className="p-4 text-xs text-slate-600">
                  {l.startDate ? new Date(l.startDate).toLocaleDateString('en-IN') : '-'} – {l.endDate ? new Date(l.endDate).toLocaleDateString('en-IN') : '-'}
                </td>
                <td className="p-4 text-xs text-slate-600 max-w-xs">{l.reason}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${
                    l.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : l.status === 'rejected' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {l.status}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex justify-end gap-1.5">
                    <button onClick={() => act(l._id, 'approved')} className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100" title="Approve">
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => act(l._id, 'rejected')} className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100" title="Reject">
                      <XCircle className="w-4 h-4" />
                    </button>
                    <button onClick={() => openEdit(l)} className="p-1.5 rounded-lg bg-blue-50 text-[#0066FF] hover:bg-blue-100" title="Edit Leave">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(l)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100" title="Delete Leave">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {leaves.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-xs text-slate-400">No leave requests found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ===================== STAFF & ROLES ===================== */
const emptyEmp = () => ({
  name: '',
  email: '',
  password: '',
  role: 'staff',
  designation: 'Lab Assistant',
  center: 'Noida',
  phone: '',
  basicSalary: 15000,
  hra: 2500,
  conveyance: 1000,
  allowances: 1500,
});

export function AdminStaffManagement() {
  const [emps, setEmps] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyEmp());
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const load = () => api.get('/erp/employees').then((r) => setEmps(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['employees']);

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyEmp());
  };

  const openEdit = (emp) => {
    setEditingId(emp._id);
    setForm({
      name: emp.name || '',
      email: emp.email || '',
      password: '',
      role: emp.role || 'staff',
      designation: emp.designation || 'Executive',
      center: emp.center || 'Noida',
      phone: emp.phone || '',
      basicSalary: Number(emp.basicSalary) || 0,
      hra: Number(emp.hra) || 0,
      conveyance: Number(emp.conveyance) || 0,
      allowances: Number(emp.allowances) || 0,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        const payload = { ...form };
        delete payload.password;
        await api.put(`/erp/employees/${editingId}`, payload);
        showToast('Employee updated!');
      } else {
        await api.post('/erp/employees', form);
        showToast(`Employee added! ${form.password ? '' : 'Default password: stemkrit123'}`);
      }
      resetForm();
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save employee', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Delete employee "${emp.name}" (${emp.email})?`)) return;
    try {
      await api.delete(`/erp/employees/${emp._id}`);
      showToast('Employee deleted!');
      if (editingId === emp._id) resetForm();
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete employee', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#111827]">Staff, Teachers &amp; Role Management</h1>
        <p className="text-xs text-slate-500">Add, edit or remove employees across all 4 academy centers and configure salary packages</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-card border border-[#E8EEF7] space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-sm text-[#111827]">
            {editingId ? 'Edit Employee Profile & Salary' : 'Add New Employee'}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800">
              <X className="w-3.5 h-3.5" /> Cancel Edit
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
          <input required type="email" placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white capitalize">
            {ROLES.map((r) => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
          </select>
          <select value={form.center} onChange={(e) => setForm({ ...form, center: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white">
            {CENTERS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
          <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
          {!editingId && (
            <input type="text" placeholder="Password (default: stemkrit123)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
          )}
          <input type="number" placeholder="Basic Salary" value={form.basicSalary} onChange={(e) => setForm({ ...form, basicSalary: Number(e.target.value) || 0 })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
          <input type="number" placeholder="HRA" value={form.hra} onChange={(e) => setForm({ ...form, hra: Number(e.target.value) || 0 })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
          <input type="number" placeholder="Conveyance" value={form.conveyance} onChange={(e) => setForm({ ...form, conveyance: Number(e.target.value) || 0 })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
          <input type="number" placeholder="Allowances" value={form.allowances} onChange={(e) => setForm({ ...form, allowances: Number(e.target.value) || 0 })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
          <button
            disabled={saving}
            className="py-2.5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            {editingId ? <><Save className="w-4 h-4" /> Update Employee</> : <><Plus className="w-4 h-4" /> Add Employee</>}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl shadow-card border border-[#E8EEF7] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Role &amp; Designation</th>
              <th className="p-4">Center</th>
              <th className="p-4">Monthly Package</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {emps.map((emp) => (
              <tr key={emp._id} className="hover:bg-slate-50/50">
                <td className="p-4">
                  <div className="font-bold text-[#111827]">{emp.name}</div>
                  <div className="text-xs text-slate-500">{emp.email}{emp.phone ? ` • ${emp.phone}` : ''}</div>
                </td>
                <td className="p-4">
                  <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0066FF] text-[11px] font-bold uppercase">{emp.role}</span>
                  <div className="text-[11px] text-slate-500 mt-1">{emp.designation || '-'}</div>
                </td>
                <td className="p-4 text-xs font-medium">{emp.center}</td>
                <td className="p-4 font-bold text-emerald-600">
                  ₹{((emp.basicSalary || 0) + (emp.hra || 0) + (emp.conveyance || 0) + (emp.allowances || 0)).toLocaleString('en-IN')}
                </td>
                <td className="p-4">
                  <div className="flex justify-end gap-1.5">
                    <button onClick={() => openEdit(emp)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-[#0066FF] hover:bg-blue-100 text-xs font-bold">
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button onClick={() => handleDelete(emp)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100" title="Delete Employee">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {emps.length === 0 && (
              <tr><td colSpan={5} className="p-8 text-center text-xs text-slate-400">No employees found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ===================== TIMETABLE, TRANSPORT & LIBRARY ===================== */
const emptyTimetable = () => ({
  title: '',
  subject: 'Robotics',
  teacherName: '',
  batch: 'Evening Batch',
  center: 'Noida',
  dayOfWeek: 'Mon',
  startTime: '10:00 AM',
  endTime: '11:30 AM',
  room: 'ATL Lab 1',
});

const emptyTransport = () => ({
  vehicleNumber: '',
  routeName: '',
  driverName: '',
  driverPhone: '',
  center: 'Noida',
  capacity: 30,
  studentsCount: 0,
  timing: '8:00 AM / 4:30 PM',
  status: 'active',
});

const emptyBook = () => ({
  title: '',
  author: '',
  isbn: '',
  category: 'Robotics & AI',
  center: 'Noida',
  totalCopies: 10,
  availableCopies: 10,
});

export function AdminERPOperations() {
  const [timetable, setTimetable] = useState([]);
  const [transport, setTransport] = useState([]);
  const [books, setBooks] = useState([]);
  const [tab, setTab] = useState('timetable');

  const [ttForm, setTtForm] = useState(emptyTimetable());
  const [ttEditId, setTtEditId] = useState(null);
  const [showTtForm, setShowTtForm] = useState(false);

  const [trForm, setTrForm] = useState(emptyTransport());
  const [trEditId, setTrEditId] = useState(null);
  const [showTrForm, setShowTrForm] = useState(false);

  const [bkForm, setBkForm] = useState(emptyBook());
  const [bkEditId, setBkEditId] = useState(null);
  const [showBkForm, setShowBkForm] = useState(false);

  const { showToast } = useToast();

  const load = () => {
    api.get('/erp/timetable').then((r) => setTimetable(r.data));
    api.get('/erp/transport').then((r) => setTransport(r.data));
    api.get('/erp/library').then((r) => setBooks(r.data));
  };
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['timetable', 'transport', 'library']);

  // Timetable handlers
  const saveTt = async (e) => {
    e.preventDefault();
    try {
      if (ttEditId) {
        await api.put(`/erp/timetable/${ttEditId}`, ttForm);
        showToast('Class schedule updated!');
      } else {
        await api.post('/erp/timetable', ttForm);
        showToast('Class schedule added!');
      }
      setShowTtForm(false);
      setTtEditId(null);
      setTtForm(emptyTimetable());
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save schedule', 'error');
    }
  };

  const deleteTt = async (t) => {
    if (!window.confirm(`Delete schedule "${t.title}"?`)) return;
    try {
      await api.delete(`/erp/timetable/${t._id}`);
      showToast('Schedule deleted!');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  // Transport handlers
  const saveTr = async (e) => {
    e.preventDefault();
    try {
      if (trEditId) {
        await api.put(`/erp/transport/${trEditId}`, trForm);
        showToast('Transport route updated!');
      } else {
        await api.post('/erp/transport', trForm);
        showToast('Transport route added!');
      }
      setShowTrForm(false);
      setTrEditId(null);
      setTrForm(emptyTransport());
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save route', 'error');
    }
  };

  const deleteTr = async (v) => {
    if (!window.confirm(`Delete transport vehicle "${v.vehicleNumber}"?`)) return;
    try {
      await api.delete(`/erp/transport/${v._id}`);
      showToast('Transport route deleted!');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  // Library handlers
  const saveBk = async (e) => {
    e.preventDefault();
    try {
      if (bkEditId) {
        await api.put(`/erp/library/${bkEditId}`, bkForm);
        showToast('Book updated!');
      } else {
        await api.post('/erp/library', bkForm);
        showToast('Book added!');
      }
      setShowBkForm(false);
      setBkEditId(null);
      setBkForm(emptyBook());
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save book', 'error');
    }
  };

  const deleteBk = async (b) => {
    if (!window.confirm(`Delete book "${b.title}"?`)) return;
    try {
      await api.delete(`/erp/library/${b._id}`);
      showToast('Book deleted!');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const issueBook = async (b) => {
    const borrowerName = window.prompt(`Issue "${b.title}" to student/staff name:`);
    if (!borrowerName || !borrowerName.trim()) return;
    try {
      await api.post(`/erp/library/${b._id}/issue`, { borrowerName: borrowerName.trim() });
      showToast(`Book issued to ${borrowerName.trim()}!`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not issue book', 'error');
    }
  };

  const handleAddClick = () => {
    if (tab === 'timetable') {
      setTtEditId(null);
      setTtForm(emptyTimetable());
      setShowTtForm(true);
    } else if (tab === 'transport') {
      setTrEditId(null);
      setTrForm(emptyTransport());
      setShowTrForm(true);
    } else {
      setBkEditId(null);
      setBkForm(emptyBook());
      setShowBkForm(true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#111827]">Timetable, Transport &amp; Library</h1>
          <p className="text-xs text-slate-500">Full Add / Edit / Delete management across academy operations</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex bg-white p-1 rounded-xl border border-[#E8EEF7] gap-1">
            {[
              { id: 'timetable', label: 'Timetable', icon: Calendar },
              { id: 'transport', label: 'Transport', icon: Bus },
              { id: 'library', label: 'Library', icon: BookOpen },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
                  tab === t.id ? 'bg-[#0066FF] text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <t.icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleAddClick}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add {tab === 'timetable' ? 'Class' : tab === 'transport' ? 'Route' : 'Book'}
          </button>
        </div>
      </div>

      {/* TIMETABLE TAB */}
      {tab === 'timetable' && (
        <div className="space-y-4">
          {showTtForm && (
            <form onSubmit={saveTt} className="bg-white rounded-3xl p-6 shadow-card border border-[#E8EEF7] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-sm text-[#111827]">{ttEditId ? 'Edit Class Schedule' : 'Add Class Schedule'}</h2>
                <button type="button" onClick={() => setShowTtForm(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"><X className="w-4 h-4" /></button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input required placeholder="Class Title *" value={ttForm.title} onChange={(e) => setTtForm({ ...ttForm, title: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <input placeholder="Subject" value={ttForm.subject} onChange={(e) => setTtForm({ ...ttForm, subject: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <input required placeholder="Teacher Name *" value={ttForm.teacherName} onChange={(e) => setTtForm({ ...ttForm, teacherName: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <input placeholder="Batch" value={ttForm.batch} onChange={(e) => setTtForm({ ...ttForm, batch: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <select value={ttForm.center} onChange={(e) => setTtForm({ ...ttForm, center: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white">
                  {CENTERS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={ttForm.dayOfWeek} onChange={(e) => setTtForm({ ...ttForm, dayOfWeek: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white">
                  {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <input placeholder="Start Time (e.g. 10:00 AM)" value={ttForm.startTime} onChange={(e) => setTtForm({ ...ttForm, startTime: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <input placeholder="End Time (e.g. 11:30 AM)" value={ttForm.endTime} onChange={(e) => setTtForm({ ...ttForm, endTime: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <input placeholder="Room / Lab" value={ttForm.room} onChange={(e) => setTtForm({ ...ttForm, room: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowTtForm(false)} className="px-4 py-2 rounded-xl border border-[#E8EEF7] text-xs font-bold text-slate-600">Cancel</button>
                <button className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-bold"><Save className="w-3.5 h-3.5" /> {ttEditId ? 'Update' : 'Save'} Class</button>
              </div>
            </form>
          )}
          <div className="grid md:grid-cols-3 gap-4">
            {timetable.map((t) => (
              <div key={t._id} className="bg-white rounded-2xl p-5 shadow-card border border-[#E8EEF7] space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-[#0066FF]">
                  <span>{t.dayOfWeek} • {t.room} • {t.center}</span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setTtEditId(t._id);
                        setTtForm({
                          title: t.title || '',
                          subject: t.subject || 'Robotics',
                          teacherName: t.teacherName || '',
                          batch: t.batch || 'Evening Batch',
                          center: t.center || 'Noida',
                          dayOfWeek: t.dayOfWeek || 'Mon',
                          startTime: t.startTime || '10:00 AM',
                          endTime: t.endTime || '11:30 AM',
                          room: t.room || 'ATL Lab 1',
                        });
                        setShowTtForm(true);
                      }}
                      className="p-1.5 rounded-lg bg-blue-50 text-[#0066FF] hover:bg-blue-100"
                      title="Edit Class"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deleteTt(t)} className="p-1.5 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100" title="Delete Class">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="font-extrabold text-sm text-[#111827]">{t.title}</div>
                <div className="text-xs text-slate-500">{t.teacherName} • {t.batch}</div>
                <div className="text-xs font-semibold text-slate-600">{t.startTime} – {t.endTime}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TRANSPORT TAB */}
      {tab === 'transport' && (
        <div className="space-y-4">
          {showTrForm && (
            <form onSubmit={saveTr} className="bg-white rounded-3xl p-6 shadow-card border border-[#E8EEF7] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-sm text-[#111827]">{trEditId ? 'Edit Transport Route' : 'Add Transport Route'}</h2>
                <button type="button" onClick={() => setShowTrForm(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"><X className="w-4 h-4" /></button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input required placeholder="Vehicle Number (e.g. UP16-AB-1234) *" value={trForm.vehicleNumber} onChange={(e) => setTrForm({ ...trForm, vehicleNumber: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <input required placeholder="Route Name *" value={trForm.routeName} onChange={(e) => setTrForm({ ...trForm, routeName: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <input required placeholder="Driver Name *" value={trForm.driverName} onChange={(e) => setTrForm({ ...trForm, driverName: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <input placeholder="Driver Phone" value={trForm.driverPhone} onChange={(e) => setTrForm({ ...trForm, driverPhone: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <select value={trForm.center} onChange={(e) => setTrForm({ ...trForm, center: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white">
                  {CENTERS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input placeholder="Timing (e.g. 8:00 AM / 4:30 PM)" value={trForm.timing} onChange={(e) => setTrForm({ ...trForm, timing: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <input type="number" placeholder="Capacity" value={trForm.capacity} onChange={(e) => setTrForm({ ...trForm, capacity: Number(e.target.value) || 0 })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <input type="number" placeholder="Students Count" value={trForm.studentsCount} onChange={(e) => setTrForm({ ...trForm, studentsCount: Number(e.target.value) || 0 })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <select value={trForm.status} onChange={(e) => setTrForm({ ...trForm, status: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white capitalize">
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowTrForm(false)} className="px-4 py-2 rounded-xl border border-[#E8EEF7] text-xs font-bold text-slate-600">Cancel</button>
                <button className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-bold"><Save className="w-3.5 h-3.5" /> {trEditId ? 'Update' : 'Save'} Route</button>
              </div>
            </form>
          )}
          <div className="grid md:grid-cols-2 gap-4">
            {transport.map((v) => (
              <div key={v._id} className="bg-white rounded-2xl p-5 shadow-card border border-[#E8EEF7] flex justify-between items-center gap-3">
                <div>
                  <div className="font-mono text-xs font-bold text-[#0066FF]">{v.vehicleNumber} • {v.center}</div>
                  <div className="font-extrabold text-sm text-[#111827]">{v.routeName}</div>
                  <div className="text-xs text-slate-500">Driver: {v.driverName} ({v.driverPhone}) • {v.studentsCount}/{v.capacity} Seats</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{v.timing}</div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${v.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                    {v.status}
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setTrEditId(v._id);
                        setTrForm({
                          vehicleNumber: v.vehicleNumber || '',
                          routeName: v.routeName || '',
                          driverName: v.driverName || '',
                          driverPhone: v.driverPhone || '',
                          center: v.center || 'Noida',
                          capacity: Number(v.capacity) || 30,
                          studentsCount: Number(v.studentsCount) || 0,
                          timing: v.timing || '8:00 AM / 4:30 PM',
                          status: v.status || 'active',
                        });
                        setShowTrForm(true);
                      }}
                      className="p-1.5 rounded-lg bg-blue-50 text-[#0066FF] hover:bg-blue-100"
                      title="Edit Route"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deleteTr(v)} className="p-1.5 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100" title="Delete Route">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LIBRARY TAB */}
      {tab === 'library' && (
        <div className="space-y-4">
          {showBkForm && (
            <form onSubmit={saveBk} className="bg-white rounded-3xl p-6 shadow-card border border-[#E8EEF7] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-sm text-[#111827]">{bkEditId ? 'Edit Library Book' : 'Add Library Book'}</h2>
                <button type="button" onClick={() => setShowBkForm(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"><X className="w-4 h-4" /></button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input required placeholder="Book Title *" value={bkForm.title} onChange={(e) => setBkForm({ ...bkForm, title: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <input required placeholder="Author *" value={bkForm.author} onChange={(e) => setBkForm({ ...bkForm, author: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <input placeholder="ISBN" value={bkForm.isbn} onChange={(e) => setBkForm({ ...bkForm, isbn: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <input placeholder="Category" value={bkForm.category} onChange={(e) => setBkForm({ ...bkForm, category: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                <select value={bkForm.center} onChange={(e) => setBkForm({ ...bkForm, center: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[#E8EEF7] text-sm bg-white">
                  {CENTERS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" min="0" placeholder="Total" value={bkForm.totalCopies} onChange={(e) => setBkForm({ ...bkForm, totalCopies: Number(e.target.value) || 0 })} className="px-3 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                  {bkEditId && (
                    <input type="number" min="0" placeholder="Avail" value={bkForm.availableCopies} onChange={(e) => setBkForm({ ...bkForm, availableCopies: Number(e.target.value) || 0 })} className="px-3 py-2.5 rounded-xl border border-[#E8EEF7] text-sm" />
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowBkForm(false)} className="px-4 py-2 rounded-xl border border-[#E8EEF7] text-xs font-bold text-slate-600">Cancel</button>
                <button className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-bold"><Save className="w-3.5 h-3.5" /> {bkEditId ? 'Update' : 'Save'} Book</button>
              </div>
            </form>
          )}
          <div className="grid md:grid-cols-3 gap-4">
            {books.map((b) => (
              <div key={b._id} className="bg-white rounded-2xl p-5 shadow-card border border-[#E8EEF7] space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-[#0066FF]">
                  <span>{b.category} • {b.center}</span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setBkEditId(b._id);
                        setBkForm({
                          title: b.title || '',
                          author: b.author || '',
                          isbn: b.isbn || '',
                          category: b.category || 'Robotics & AI',
                          center: b.center || 'Noida',
                          totalCopies: Number(b.totalCopies) || 0,
                          availableCopies: Number(b.availableCopies) || 0,
                        });
                        setShowBkForm(true);
                      }}
                      className="p-1.5 rounded-lg bg-blue-50 text-[#0066FF] hover:bg-blue-100"
                      title="Edit Book"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deleteBk(b)} className="p-1.5 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100" title="Delete Book">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="font-extrabold text-sm text-[#111827]">{b.title}</div>
                <div className="text-xs text-slate-500">{b.author}{b.isbn ? ` • ISBN: ${b.isbn}` : ''}</div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-bold text-emerald-600">{b.availableCopies}/{b.totalCopies} Available</span>
                  <button
                    onClick={() => issueBook(b)}
                    disabled={b.availableCopies <= 0}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold disabled:opacity-40"
                  >
                    <BookMarked className="w-3 h-3" /> Issue
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
