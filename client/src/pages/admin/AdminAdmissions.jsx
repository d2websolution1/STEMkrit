import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  IndianRupee,
  Users,
  Clock,
  CheckCircle2,
  Trash2,
  Printer,
  Wallet,
  X,
  AlertCircle,
} from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';
import { useToast } from '../../context/ToastContext';

const PROGRAMS = [
  { name: 'Full-Stack MERN Development', fee: 18000 },
  { name: 'Robotics & Arduino Mastery', fee: 15000 },
  { name: 'AI & Machine Learning Bootcamp', fee: 20000 },
  { name: 'Data Science & Python Program', fee: 14000 },
  { name: 'Digital Marketing Pro', fee: 10000 },
  { name: 'ATL Lab Annual Membership', fee: 12000 },
];

export default function AdminAdmissions() {
  const [tab, setTab] = useState('admissions');
  const [admissions, setAdmissions] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [summary, setSummary] = useState({
    totalAdmissions: 0,
    pendingCount: 0,
    enrolledCount: 0,
    totalFeeExpected: 0,
    totalCollected: 0,
    totalDue: 0,
  });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [feeFilter, setFeeFilter] = useState('All');
  const [showNewForm, setShowNewForm] = useState(false);
  const [feeModal, setFeeModal] = useState(null);
  const [printReceipt, setPrintReceipt] = useState(null);
  const { showToast } = useToast();

  const [newForm, setNewForm] = useState({
    studentName: '',
    email: '',
    phone: '',
    parentName: '',
    center: 'Noida',
    program: PROGRAMS[0].name,
    batch: 'Evening Batch',
    totalFee: PROGRAMS[0].fee,
    discount: 0,
    initialPayment: 0,
    paymentMode: 'UPI',
    transactionRef: '',
    status: 'enrolled',
  });

  const [feeForm, setFeeForm] = useState({
    amount: '',
    paymentMode: 'UPI',
    installmentLabel: 'Installment',
    transactionRef: '',
    remarks: '',
  });

  const load = async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (feeFilter !== 'All') params.set('feeStatus', feeFilter);
      if (search.trim()) params.set('search', search.trim());

      const [admRes, feeRes] = await Promise.all([
        api.get(`/admissions?${params.toString()}`),
        api.get('/admissions/fees'),
      ]);
      setAdmissions(admRes.data.admissions);
      setSummary(admRes.data.summary);
      setReceipts(feeRes.data);
    } catch {
      showToast('Failed to load admissions & fees', 'error');
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter, feeFilter, search]);

  useRealtime(load, ['admissions', 'fees']);

  const createAdmission = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admissions', newForm);
      showToast('Student admitted successfully!');
      setShowNewForm(false);
      setNewForm({
        studentName: '',
        email: '',
        phone: '',
        parentName: '',
        center: 'Noida',
        program: PROGRAMS[0].name,
        batch: 'Evening Batch',
        totalFee: PROGRAMS[0].fee,
        discount: 0,
        initialPayment: 0,
        paymentMode: 'UPI',
        transactionRef: '',
        status: 'enrolled',
      });
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create admission', 'error');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/admissions/${id}`, { status });
      showToast(`Admission marked as ${status}`);
      load();
    } catch {
      showToast('Failed to update status', 'error');
    }
  };

  const collectFee = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/admissions/${feeModal._id}/fees`, feeForm);
      showToast(`Fee receipt ${data.receipt.receiptNumber} recorded!`);
      setFeeModal(null);
      setFeeForm({ amount: '', paymentMode: 'UPI', installmentLabel: 'Installment', transactionRef: '', remarks: '' });
      setPrintReceipt(data.receipt);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not record payment', 'error');
    }
  };

  const deleteAdmission = async (id) => {
    if (!confirm('Delete this admission and all its fee receipts?')) return;
    await api.delete(`/admissions/${id}`);
    showToast('Admission deleted');
    load();
  };

  const deleteReceipt = async (feeId) => {
    if (!confirm('Delete this fee receipt and recalculate balance?')) return;
    await api.delete(`/admissions/fees/${feeId}`);
    showToast('Receipt removed & balance updated');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#16163B]">Admissions &amp; Fee Management</h1>
          <p className="text-xs text-slate-500">
            Manage student admissions, approvals, fee installments, dues &amp; printable receipts
          </p>
        </div>
        <button
          onClick={() => setShowNewForm((s) => !s)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white text-xs font-bold shadow-soft transition"
        >
          <Plus className="w-4 h-4" /> New Admission
        </button>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Admissions', val: summary.totalAdmissions, icon: Users, color: 'bg-brand-50 text-[#4F35D6]' },
          { label: 'Pending Approvals', val: summary.pendingCount, icon: Clock, color: 'bg-amber-50 text-amber-600' },
          { label: 'Total Fee Collected', val: `₹${summary.totalCollected.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Pending Fee Due', val: `₹${summary.totalDue.toLocaleString('en-IN')}`, icon: AlertCircle, color: 'bg-rose-50 text-rose-600' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 card-pro flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${kpi.color}`}>
              <kpi.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">{kpi.label}</div>
              <div className="text-2xl font-extrabold text-[#16163B]">{kpi.val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* New Admission Form */}
      {showNewForm && (
        <form onSubmit={createAdmission} className="bg-white rounded-3xl p-6 shadow-card border border-brand-100 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-[#16163B]">Add New Student Admission</h2>
            <button type="button" onClick={() => setShowNewForm(false)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <input required placeholder="Student Name *" value={newForm.studentName} onChange={(e) => setNewForm({ ...newForm, studentName: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <input required type="email" placeholder="Email *" value={newForm.email} onChange={(e) => setNewForm({ ...newForm, email: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <input required placeholder="Phone *" value={newForm.phone} onChange={(e) => setNewForm({ ...newForm, phone: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <input placeholder="Parent Name" value={newForm.parentName} onChange={(e) => setNewForm({ ...newForm, parentName: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <select value={newForm.center} onChange={(e) => setNewForm({ ...newForm, center: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm">
              {['Noida', 'Gurugram', 'Delhi', 'Lucknow'].map((c) => <option key={c} value={c}>{c} Center</option>)}
            </select>
            <select
              value={newForm.program}
              onChange={(e) => {
                const found = PROGRAMS.find((p) => p.name === e.target.value);
                setNewForm({ ...newForm, program: e.target.value, totalFee: found ? found.fee : 12000 });
              }}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            >
              {PROGRAMS.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
            </select>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500">Total Fee (₹)</label>
              <input type="number" min={0} value={newForm.totalFee} onChange={(e) => setNewForm({ ...newForm, totalFee: Number(e.target.value) })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500">Discount (₹)</label>
              <input type="number" min={0} value={newForm.discount} onChange={(e) => setNewForm({ ...newForm, discount: Number(e.target.value) })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500">Initial Fee Paid Now (₹)</label>
              <input type="number" min={0} value={newForm.initialPayment} onChange={(e) => setNewForm({ ...newForm, initialPayment: Number(e.target.value) })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
          </div>
          <div className="flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Save Admission</button>
            <button type="button" onClick={() => setShowNewForm(false)} className="px-5 py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
          </div>
        </form>
      )}

      {/* Tabs + Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 gap-1">
          <button
            onClick={() => setTab('admissions')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${tab === 'admissions' ? 'bg-[#4F35D6] text-white' : 'text-slate-600'}`}
          >
            Admissions ({admissions.length})
          </button>
          <button
            onClick={() => setTab('receipts')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${tab === 'receipts' ? 'bg-[#4F35D6] text-white' : 'text-slate-600'}`}
          >
            Fee Receipts ({receipts.length})
          </button>
        </div>

        {tab === 'admissions' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student / ADM#..."
                className="pl-8 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
              />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold">
              <option value="All">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="enrolled">Enrolled</option>
              <option value="rejected">Rejected</option>
            </select>
            <select value={feeFilter} onChange={(e) => setFeeFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold">
              <option value="All">All Fees</option>
              <option value="unpaid">Unpaid</option>
              <option value="partial">Partial</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        )}
      </div>

      {/* Admissions Table */}
      {tab === 'admissions' && (
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-4">Admission &amp; Student</th>
                <th className="p-4">Program &amp; Center</th>
                <th className="p-4">Fee Summary</th>
                <th className="p-4">Fee Status</th>
                <th className="p-4">Admission Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {admissions.map((a) => (
                <tr key={a._id} className="hover:bg-slate-50/50">
                  <td className="p-4">
                    <div className="text-[11px] font-mono font-bold text-[#4F35D6]">{a.admissionNumber}</div>
                    <div className="font-bold text-[#16163B]">{a.studentName}</div>
                    <div className="text-[11px] text-slate-500">{a.email} • {a.phone}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-xs text-[#16163B]">{a.program}</div>
                    <div className="text-[11px] text-slate-500">{a.center} • {a.batch}</div>
                  </td>
                  <td className="p-4 text-xs">
                    <div>Net: <strong>₹{Math.max(0, a.totalFee - a.discount).toLocaleString('en-IN')}</strong></div>
                    <div className="text-emerald-600 font-semibold">Paid: ₹{a.paidAmount.toLocaleString('en-IN')}</div>
                    <div className="text-rose-600 font-semibold">Due: ₹{a.dueAmount.toLocaleString('en-IN')}</div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${
                      a.feeStatus === 'paid'
                        ? 'bg-emerald-50 text-emerald-600'
                        : a.feeStatus === 'partial'
                        ? 'bg-amber-50 text-amber-600'
                        : 'bg-rose-50 text-rose-600'
                    }`}>
                      {a.feeStatus}
                    </span>
                  </td>
                  <td className="p-4">
                    <select
                      value={a.status}
                      onChange={(e) => updateStatus(a._id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold capitalize"
                    >
                      <option value="pending">pending</option>
                      <option value="approved">approved</option>
                      <option value="enrolled">enrolled</option>
                      <option value="rejected">rejected</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setFeeModal(a);
                          setFeeForm({
                            amount: a.dueAmount > 0 ? a.dueAmount : '',
                            paymentMode: 'UPI',
                            installmentLabel: a.paidAmount === 0 ? 'Admission Fee' : 'Installment',
                            transactionRef: '',
                            remarks: '',
                          });
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                      >
                        <Wallet className="w-3.5 h-3.5" /> Collect Fee
                      </button>
                      <button onClick={() => deleteAdmission(a._id)} className="p-2 rounded-lg bg-rose-50 text-rose-600" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Fee Receipts Tab */}
      {tab === 'receipts' && (
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-4">Receipt #</th>
                <th className="p-4">Student</th>
                <th className="p-4">Program</th>
                <th className="p-4">Mode</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Date</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {receipts.map((r) => (
                <tr key={r._id}>
                  <td className="p-4 font-mono text-xs font-bold text-[#4F35D6]">{r.receiptNumber}</td>
                  <td className="p-4">
                    <div className="font-bold text-[#16163B]">{r.studentName}</div>
                    <div className="text-[11px] text-slate-500">{r.admissionNumber}</div>
                  </td>
                  <td className="p-4 text-xs text-slate-600">{r.program} • {r.installmentLabel}</td>
                  <td className="p-4 text-xs font-bold">{r.paymentMode}</td>
                  <td className="p-4 font-extrabold text-emerald-600">₹{r.amount.toLocaleString('en-IN')}</td>
                  <td className="p-4 text-xs text-slate-500">{new Date(r.paidAt).toLocaleDateString()}</td>
                  <td className="p-4 flex gap-1.5">
                    <button onClick={() => setPrintReceipt(r)} className="p-2 rounded-lg bg-brand-50 text-[#4F35D6]" title="Print Receipt">
                      <Printer className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteReceipt(r._id)} className="p-2 rounded-lg bg-rose-50 text-rose-600" title="Delete Receipt">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Collect Fee Modal */}
      {feeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={collectFee} className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base text-[#16163B]">Collect Fee Payment</h3>
                <p className="text-xs text-slate-500">{feeModal.studentName} • Due: ₹{feeModal.dueAmount.toLocaleString('en-IN')}</p>
              </div>
              <button type="button" onClick={() => setFeeModal(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Amount (₹) *</label>
                <input required type="number" min={1} value={feeForm.amount} onChange={(e) => setFeeForm({ ...feeForm, amount: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Payment Mode</label>
                  <select value={feeForm.paymentMode} onChange={(e) => setFeeForm({ ...feeForm, paymentMode: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm">
                    {['UPI', 'Cash', 'Card', 'Bank Transfer', 'Razorpay'].map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Label</label>
                  <input value={feeForm.installmentLabel} onChange={(e) => setFeeForm({ ...feeForm, installmentLabel: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                </div>
              </div>
              <input placeholder="Transaction Ref / UPI ID (optional)" value={feeForm.transactionRef} onChange={(e) => setFeeForm({ ...feeForm, transactionRef: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <input placeholder="Remarks (optional)" value={feeForm.remarks} onChange={(e) => setFeeForm({ ...feeForm, remarks: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>
            <button className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">
              Record Payment &amp; Generate Receipt
            </button>
          </form>
        </div>
      )}

      {/* Printable Fee Receipt Modal */}
      {printReceipt && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-7 shadow-2xl space-y-5">
            <div className="text-center border-b border-slate-100 pb-4">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 no-print" />
              <div className="font-extrabold text-lg text-[#16163B]">STEMkrit Fee Receipt</div>
              <div className="text-xs font-mono text-[#4F35D6] font-bold">{printReceipt.receiptNumber}</div>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-slate-500">Student</span><strong>{printReceipt.studentName}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Admission #</span><strong className="font-mono">{printReceipt.admissionNumber}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Program</span><strong>{printReceipt.program}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Center</span><strong>{printReceipt.center}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Payment Mode</span><strong>{printReceipt.paymentMode}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Installment</span><strong>{printReceipt.installmentLabel}</strong></div>
              {printReceipt.transactionRef && (
                <div className="flex justify-between"><span className="text-slate-500">Txn Ref</span><strong className="font-mono">{printReceipt.transactionRef}</strong></div>
              )}
              <div className="flex justify-between pt-3 border-t border-slate-100 text-base font-extrabold text-emerald-600">
                <span>Amount Paid</span>
                <span>₹{printReceipt.amount.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="flex gap-2 no-print">
              <button onClick={() => window.print()} className="flex-1 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5">
                <Printer className="w-4 h-4" /> Print Receipt
              </button>
              <button onClick={() => setPrintReceipt(null)} className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
