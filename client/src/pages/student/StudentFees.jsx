import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer, Wallet, CheckCircle2, Clock } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function StudentFees() {
  const [data, setData] = useState({ admissions: [], receipts: [] });

  const load = () => {
    api.get('/admissions/my').then((r) => setData(r.data));
  };

  useEffect(() => {
    load();
  }, []);

  useRealtime(load, ['admissions', 'fees']);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#16163B]">My Admission &amp; Fees</h1>
          <p className="text-xs text-slate-500">Live admission status, balance dues, and fee receipts</p>
        </div>
        <Link to="/admission" className="px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
          + New Admission Application
        </Link>
      </div>

      {data.admissions.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center shadow-card border border-slate-100 space-y-3">
          <Wallet className="w-12 h-12 text-brand-300 mx-auto" />
          <div className="font-bold text-[#16163B]">No admission record linked yet</div>
          <p className="text-xs text-slate-500">Apply online for any offline/online academy program to track fees here.</p>
          <Link to="/admission" className="inline-block px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
            Apply Now
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {data.admissions.map((a) => {
            const netFee = Math.max(0, a.totalFee - a.discount);
            const paidPct = netFee > 0 ? Math.min(100, Math.round((a.paidAmount / netFee) * 100)) : 100;
            return (
              <div key={a._id} className="bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono font-bold text-[#4F35D6]">{a.admissionNumber}</div>
                    <h2 className="font-extrabold text-lg text-[#16163B]">{a.program}</h2>
                    <div className="text-xs text-slate-500">{a.center} Center • {a.batch}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-brand-50 text-[#4F35D6] text-xs font-bold uppercase">{a.status}</span>
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      a.feeStatus === 'paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                    }`}>
                      {a.feeStatus === 'paid' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                      {a.feeStatus}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-slate-50">
                    <div className="text-[11px] text-slate-500">Total Fee</div>
                    <div className="text-base font-extrabold text-[#16163B]">₹{netFee.toLocaleString('en-IN')}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50">
                    <div className="text-[11px] text-emerald-600">Paid</div>
                    <div className="text-base font-extrabold text-emerald-700">₹{a.paidAmount.toLocaleString('en-IN')}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-rose-50">
                    <div className="text-[11px] text-rose-600">Due</div>
                    <div className="text-base font-extrabold text-rose-700">₹{a.dueAmount.toLocaleString('en-IN')}</div>
                  </div>
                </div>

                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${paidPct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {data.receipts.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-lg text-[#16163B]">My Fee Receipts</h2>
            <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border bg-white text-xs font-bold no-print">
              <Printer className="w-4 h-4" /> Print Statement
            </button>
          </div>
          <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-4">Receipt #</th>
                  <th className="p-4">Installment</th>
                  <th className="p-4">Mode</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.receipts.map((r) => (
                  <tr key={r._id}>
                    <td className="p-4 font-mono text-xs font-bold text-[#4F35D6]">{r.receiptNumber}</td>
                    <td className="p-4 text-xs font-semibold">{r.installmentLabel}</td>
                    <td className="p-4 text-xs">{r.paymentMode}</td>
                    <td className="p-4 font-extrabold text-emerald-600">₹{r.amount.toLocaleString('en-IN')}</td>
                    <td className="p-4 text-xs text-slate-500">{new Date(r.paidAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
