import { useEffect, useState } from 'react';
import { Wallet, Sparkles, Printer, CheckCircle2, Plus, Edit3, Trash2, X, Save } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { useRealtime } from '../../hooks/useRealtime';
import SalarySlipModal from '../../components/SalarySlipModal';

const CENTERS = ['Noida', 'Gurugram', 'Delhi', 'Lucknow'];
const ROLES = ['teacher', 'staff', 'branch_admin', 'hr_manager', 'accountant'];

const emptyForm = (month) => ({
  employeeName: '',
  employeeEmail: '',
  designation: 'Teacher',
  role: 'teacher',
  center: 'Noida',
  month: month || new Date().toISOString().slice(0, 7),
  basicSalary: 20000,
  hra: 3000,
  conveyance: 0,
  allowances: 2000,
  bonus: 0,
  leaveDeduction: 0,
  advanceDeduction: 0,
  loanDeduction: 0,
  taxDeduction: 0,
  paymentMode: 'Bank Transfer',
  status: 'pending',
});

export default function AdminPayroll() {
  const [data, setData] = useState({
    slips: [],
    summary: { totalGross: 0, totalDeductions: 0, totalNet: 0, paidTotal: 0, pendingCount: 0 },
  });
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [activeSlip, setActiveSlip] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm(new Date().toISOString().slice(0, 7)));
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const load = () => api.get('/erp/payroll').then((r) => setData(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['payroll']);

  const generate = async () => {
    try {
      const res = await api.post('/erp/payroll/generate', { month });
      showToast(res.data.message);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to generate payroll', 'error');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/erp/payroll/${id}/status`, { status });
      showToast(`Payroll marked ${status.toUpperCase()}`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm(month));
    setShowForm(true);
  };

  const openEdit = (s) => {
    setEditingId(s._id);
    setForm({
      employeeName: s.employeeName || '',
      employeeEmail: s.employeeEmail || '',
      designation: s.designation || 'Employee',
      role: s.role || 'staff',
      center: s.center || 'Noida',
      month: s.month || month,
      basicSalary: Number(s.basicSalary) || 0,
      hra: Number(s.hra) || 0,
      conveyance: Number(s.conveyance) || 0,
      allowances: Number(s.allowances) || 0,
      bonus: Number(s.bonus) || 0,
      leaveDeduction: Number(s.leaveDeduction) || 0,
      advanceDeduction: Number(s.advanceDeduction) || 0,
      loanDeduction: Number(s.loanDeduction) || 0,
      taxDeduction: Number(s.taxDeduction) || 0,
      paymentMode: s.paymentMode || 'Bank Transfer',
      status: s.status || 'pending',
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm(month));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.employeeName.trim()) return;
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/erp/payroll/${editingId}`, form);
        showToast('Salary slip updated!');
      } else {
        await api.post('/erp/payroll', form);
        showToast('Salary slip created!');
      }
      closeForm();
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save salary slip', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`Delete salary slip for "${s.employeeName}" (${s.monthLabel})?`)) return;
    try {
      await api.delete(`/erp/payroll/${s._id}`);
      showToast('Salary slip deleted!');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete salary slip', 'error');
    }
  };

  const previewGross =
    (Number(form.basicSalary) || 0) +
    (Number(form.hra) || 0) +
    (Number(form.conveyance) || 0) +
    (Number(form.allowances) || 0) +
    (Number(form.bonus) || 0);
  const previewDeductions =
    (Number(form.leaveDeduction) || 0) +
    (Number(form.advanceDeduction) || 0) +
    (Number(form.loanDeduction) || 0) +
    (Number(form.taxDeduction) || 0);
  const previewNet = Math.max(0, previewGross - previewDeductions);

  const barHeights = [62, 82, 58, 92, 74, 80, 70, 64, 78];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];

  const setNum = (field) => (e) => setForm({ ...form, [field]: Number(e.target.value) || 0 });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#111827]">HR &amp; Payroll Management</h1>
          <p className="text-xs text-slate-500">Monthly payroll generation, HRA/allowances, deductions &amp; full Add / Edit / Delete slip control</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#E8EEF7] bg-white text-xs font-bold"
          />
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Salary Slip
          </button>
          <button
            onClick={generate}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-md"
          >
            <Sparkles className="w-4 h-4" /> Generate Monthly Payroll
          </button>
        </div>
      </div>

      {/* Add / Edit Salary Slip Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-card border border-[#E8EEF7] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-[#111827]">
              {editingId ? 'Edit Salary Slip' : 'Create Manual Salary Slip'}
            </h2>
            <button type="button" onClick={closeForm} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Employee Name *</label>
              <input
                required
                placeholder="e.g. Amit Sharma"
                value={form.employeeName}
                onChange={(e) => setForm({ ...form, employeeName: e.target.value })}
                className="mt-1 w-full px-3.5 py-2 rounded-xl border border-[#E8EEF7] text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Email</label>
              <input
                type="email"
                placeholder="employee@stemkrit.com"
                value={form.employeeEmail}
                onChange={(e) => setForm({ ...form, employeeEmail: e.target.value })}
                className="mt-1 w-full px-3.5 py-2 rounded-xl border border-[#E8EEF7] text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Designation</label>
              <input
                placeholder="e.g. Senior Teacher"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="mt-1 w-full px-3.5 py-2 rounded-xl border border-[#E8EEF7] text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="mt-1 w-full px-3.5 py-2 rounded-xl border border-[#E8EEF7] text-sm bg-white capitalize"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Center</label>
              <select
                value={form.center}
                onChange={(e) => setForm({ ...form, center: e.target.value })}
                className="mt-1 w-full px-3.5 py-2 rounded-xl border border-[#E8EEF7] text-sm bg-white"
              >
                {CENTERS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Month</label>
              <input
                required
                type="month"
                value={form.month}
                onChange={(e) => setForm({ ...form, month: e.target.value })}
                className="mt-1 w-full px-3.5 py-2 rounded-xl border border-[#E8EEF7] text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Payment Mode</label>
              <select
                value={form.paymentMode}
                onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
                className="mt-1 w-full px-3.5 py-2 rounded-xl border border-[#E8EEF7] text-sm bg-white"
              >
                {['Bank Transfer', 'UPI', 'Cash', 'Cheque'].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="mt-1 w-full px-3.5 py-2 rounded-xl border border-[#E8EEF7] text-sm bg-white capitalize"
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="text-[11px] font-bold text-emerald-600 uppercase">Basic Salary (₹)</label>
              <input type="number" min="0" value={form.basicSalary} onChange={setNum('basicSalary')} className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E8EEF7] text-sm" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-emerald-600 uppercase">HRA (₹)</label>
              <input type="number" min="0" value={form.hra} onChange={setNum('hra')} className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E8EEF7] text-sm" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-emerald-600 uppercase">Conveyance (₹)</label>
              <input type="number" min="0" value={form.conveyance} onChange={setNum('conveyance')} className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E8EEF7] text-sm" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-emerald-600 uppercase">Allowances (₹)</label>
              <input type="number" min="0" value={form.allowances} onChange={setNum('allowances')} className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E8EEF7] text-sm" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-emerald-600 uppercase">Bonus (₹)</label>
              <input type="number" min="0" value={form.bonus} onChange={setNum('bonus')} className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E8EEF7] text-sm" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] font-bold text-rose-500 uppercase">Leave Deduction (₹)</label>
              <input type="number" min="0" value={form.leaveDeduction} onChange={setNum('leaveDeduction')} className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E8EEF7] text-sm" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-rose-500 uppercase">Advance Deduction (₹)</label>
              <input type="number" min="0" value={form.advanceDeduction} onChange={setNum('advanceDeduction')} className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E8EEF7] text-sm" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-rose-500 uppercase">Loan Deduction (₹)</label>
              <input type="number" min="0" value={form.loanDeduction} onChange={setNum('loanDeduction')} className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E8EEF7] text-sm" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-rose-500 uppercase">Tax / TDS (₹)</label>
              <input type="number" min="0" value={form.taxDeduction} onChange={setNum('taxDeduction')} className="mt-1 w-full px-3 py-2 rounded-xl border border-[#E8EEF7] text-sm" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap gap-5 text-xs font-bold">
              <span className="text-slate-600">Gross: <span className="text-emerald-600">₹{previewGross.toLocaleString('en-IN')}</span></span>
              <span className="text-slate-600">Deductions: <span className="text-rose-500">-₹{previewDeductions.toLocaleString('en-IN')}</span></span>
              <span className="text-slate-900 text-sm">Net Salary: <span className="text-[#0066FF]">₹{previewNet.toLocaleString('en-IN')}</span></span>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={closeForm} className="px-4 py-2 rounded-xl border border-[#E8EEF7] text-xs font-bold text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : editingId ? 'Update Slip' : 'Create Slip'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Cloudvira ERP Monthly Salary Summary Chart + KPIs */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 shadow-card border border-[#E8EEF7]">
          <div className="flex items-center justify-between mb-6">
            <div className="font-extrabold text-base text-[#111827]">Monthly salary summary</div>
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" /> Salary</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-400" /> Deductions / Tax</span>
            </div>
          </div>
          <div className="grid grid-cols-9 gap-3 items-end h-44 px-2">
            {months.map((m, i) => (
              <div key={m} className="flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-3.5 rounded-full overflow-hidden flex flex-col justify-end" style={{ height: `${barHeights[i]}%` }}>
                  <div className="bg-[#4F46E5] flex-[2]" />
                  <div className="bg-rose-400 flex-1" />
                </div>
                <span className="text-[11px] font-semibold text-slate-400">{m}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-3xl p-6 shadow-card border border-[#E8EEF7] space-y-4">
          <div className="font-extrabold text-sm text-[#111827]">Summary Overview</div>
          {[
            { label: 'Total Deductions', val: `₹${data.summary.totalDeductions.toLocaleString('en-IN')}`, bg: 'bg-rose-50 text-rose-500' },
            { label: 'Total Net Payroll', val: `₹${data.summary.totalNet.toLocaleString('en-IN')}`, bg: 'bg-blue-50 text-[#0066FF]' },
            { label: 'Total Disbursed (Paid)', val: `₹${data.summary.paidTotal.toLocaleString('en-IN')}`, bg: 'bg-emerald-50 text-emerald-600' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.bg}`}>
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-semibold">{item.label}</div>
                <div className="text-lg font-extrabold text-[#111827]">{item.val}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Salary Slips Table */}
      <div className="bg-white rounded-2xl shadow-card border border-[#E8EEF7] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">Employee</th>
              <th className="p-4">Month</th>
              <th className="p-4">Gross Earnings</th>
              <th className="p-4">Deduction</th>
              <th className="p-4">Net Salary</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.slips.map((s) => (
              <tr key={s._id} className="hover:bg-slate-50/50">
                <td className="p-4">
                  <div className="font-bold text-[#111827]">{s.employeeName}</div>
                  <div className="text-[11px] text-slate-500">{s.designation} • {s.center}</div>
                </td>
                <td className="p-4 text-xs font-semibold">{s.monthLabel}</td>
                <td className="p-4 text-xs">₹{(s.grossEarnings || 0).toLocaleString('en-IN')}</td>
                <td className="p-4 text-xs text-rose-500 font-semibold">-₹{(s.totalDeductions || 0).toLocaleString('en-IN')}</td>
                <td className="p-4 font-extrabold text-[#0066FF]">₹{(s.netSalary || 0).toLocaleString('en-IN')}</td>
                <td className="p-4">
                  <select
                    value={s.status}
                    onChange={(e) => updateStatus(s._id, e.target.value)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-bold uppercase ${
                      s.status === 'paid' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <option value="pending">pending</option>
                    <option value="approved">approved</option>
                    <option value="paid">paid</option>
                  </select>
                </td>
                <td className="p-4">
                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() => setActiveSlip(s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold"
                    >
                      <Printer className="w-3.5 h-3.5" /> PDF
                    </button>
                    {s.status !== 'paid' && (
                      <button
                        onClick={() => updateStatus(s._id, 'paid')}
                        className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                        title="Mark Paid"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => openEdit(s)}
                      className="p-1.5 rounded-lg bg-blue-50 text-[#0066FF] hover:bg-blue-100"
                      title="Edit Salary Slip"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(s)}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                      title="Delete Salary Slip"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {data.slips.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-xs text-slate-400">
                  No payroll slips found. Click &ldquo;Add Salary Slip&rdquo; or &ldquo;Generate Monthly Payroll&rdquo;.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <SalarySlipModal slip={activeSlip} onClose={() => setActiveSlip(null)} />
    </div>
  );
}
