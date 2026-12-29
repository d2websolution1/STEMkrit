import { useEffect, useState } from 'react';
import { Wallet, Sparkles, Printer, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { useRealtime } from '../../hooks/useRealtime';
import SalarySlipModal from '../../components/SalarySlipModal';

export default function AdminPayroll() {
  const [data, setData] = useState({ slips: [], summary: { totalGross: 0, totalDeductions: 0, totalNet: 0, paidTotal: 0, pendingCount: 0 } });
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [activeSlip, setActiveSlip] = useState(null);
  const { showToast } = useToast();

  const load = () => api.get('/erp/payroll').then((r) => setData(r.data));
  useEffect(() => { load(); }, []);
  useRealtime(load, ['payroll']);

  const generate = async () => {
    const res = await api.post('/erp/payroll/generate', { month });
    showToast(res.data.message);
    load();
  };

  const updateStatus = async (id, status) => {
    await api.put(`/erp/payroll/${id}/status`, { status });
    showToast(`Payroll marked ${status.toUpperCase()}`);
    load();
  };

  const barHeights = [62, 82, 58, 92, 74, 80, 70, 64, 78];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#111827]">HR &amp; Payroll Management</h1>
          <p className="text-xs text-slate-500">Monthly payroll generation, HRA/allowances, LWP deductions &amp; PDF salary slips</p>
        </div>
        <div className="flex items-center gap-2">
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="px-3.5 py-2 rounded-xl border bg-white text-xs font-bold" />
          <button onClick={generate} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-md">
            <Sparkles className="w-4 h-4" /> Generate Monthly Payroll
          </button>
        </div>
      </div>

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
            { label: 'Total Net Payroll', val: `₹${data.summary.totalNet.toLocaleString('en-IN')}`, bg: 'bg-brand-50 text-[#4F35D6]' },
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
              <th className="p-4">Basic + HRA + Allow</th>
              <th className="p-4">Deduction</th>
              <th className="p-4">Net Salary</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {data.slips.map((s) => (
              <tr key={s._id} className="hover:bg-slate-50/50">
                <td className="p-4">
                  <div className="font-bold text-[#111827]">{s.employeeName}</div>
                  <div className="text-[11px] text-slate-500">{s.designation} • {s.center}</div>
                </td>
                <td className="p-4 text-xs font-semibold">{s.monthLabel}</td>
                <td className="p-4 text-xs">₹{s.grossEarnings.toLocaleString('en-IN')}</td>
                <td className="p-4 text-xs text-rose-500 font-semibold">-₹{s.totalDeductions.toLocaleString('en-IN')}</td>
                <td className="p-4 font-extrabold text-[#0066FF]">₹{s.netSalary.toLocaleString('en-IN')}</td>
                <td className="p-4">
                  <select
                    value={s.status}
                    onChange={(e) => updateStatus(s._id, e.target.value)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-bold uppercase ${s.status === 'paid' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'border-slate-200'}`}
                  >
                    <option value="pending">pending</option>
                    <option value="approved">approved</option>
                    <option value="paid">paid</option>
                  </select>
                </td>
                <td className="p-4 flex gap-1.5">
                  <button onClick={() => setActiveSlip(s)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0066FF] text-white text-xs font-bold">
                    <Printer className="w-3.5 h-3.5" /> Salary Slip PDF
                  </button>
                  {s.status !== 'paid' && (
                    <button onClick={() => updateStatus(s._id, 'paid')} className="p-2 rounded-lg bg-emerald-50 text-emerald-600" title="Mark Paid">
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  )}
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
