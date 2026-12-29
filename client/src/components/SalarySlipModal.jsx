import { Printer, X } from 'lucide-react';

export default function SalarySlipModal({ slip, onClose }) {
  if (!slip) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full p-7 shadow-2xl space-y-5">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <img src="/stemkrit-logo.png" alt="STEMkrit" className="h-10 w-auto object-contain" />
            <div>
              <div className="text-lg font-extrabold text-[#16163B]">Salary Slip</div>
              <div className="text-xs text-slate-500">Employee Monthly Salary Statement</div>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 no-print">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 rounded-2xl p-4">
          <div><span className="text-slate-500">Employee Name:</span> <strong className="text-[#16163B]">{slip.employeeName}</strong></div>
          <div><span className="text-slate-500">Slip #:</span> <strong className="font-mono text-[#4F35D6]">{slip.slipNumber}</strong></div>
          <div><span className="text-slate-500">Designation:</span> <strong>{slip.designation}</strong></div>
          <div><span className="text-slate-500">Salary Month:</span> <strong>{slip.monthLabel}</strong></div>
          <div><span className="text-slate-500">Center:</span> <strong>{slip.center}</strong></div>
          <div><span className="text-slate-500">Status:</span> <strong className="uppercase text-emerald-600">{slip.status} ({slip.paymentMode})</strong></div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="border border-slate-100 rounded-2xl overflow-hidden">
            <div className="bg-emerald-50 text-emerald-700 font-extrabold px-4 py-2 uppercase">Earnings</div>
            <div className="p-4 space-y-2">
              <div className="flex justify-between"><span>Basic Salary</span><strong>₹{(slip.basicSalary || 0).toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between"><span>HRA</span><strong>₹{(slip.hra || 0).toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between"><span>Conveyance</span><strong>₹{(slip.conveyance || 0).toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between"><span>Allowances</span><strong>₹{(slip.allowances || 0).toLocaleString('en-IN')}</strong></div>
              {slip.bonus > 0 && (
                <div className="flex justify-between"><span>Bonus / Incentives</span><strong>₹{slip.bonus.toLocaleString('en-IN')}</strong></div>
              )}
              <div className="flex justify-between pt-2 border-t font-extrabold text-[#16163B]">
                <span>Gross Earnings</span>
                <span>₹{(slip.grossEarnings || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="border border-slate-100 rounded-2xl overflow-hidden">
            <div className="bg-rose-50 text-rose-700 font-extrabold px-4 py-2 uppercase">Deductions</div>
            <div className="p-4 space-y-2">
              <div className="flex justify-between"><span>Leave Deduction (LWP)</span><strong>₹{(slip.leaveDeduction || 0).toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between"><span>Advance Salary</span><strong>₹{(slip.advanceDeduction || 0).toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between"><span>Loan Deduction</span><strong>₹{(slip.loanDeduction || 0).toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between"><span>Other / Tax</span><strong>₹{(slip.taxDeduction || 0).toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between pt-2 border-t font-extrabold text-rose-600">
                <span>Total Deductions</span>
                <span>₹{(slip.totalDeductions || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-[#4F35D6] to-[#7C3AED] text-white rounded-2xl p-4 flex items-center justify-between">
          <span className="font-bold text-sm uppercase tracking-wider">Net Payable Salary</span>
          <span className="text-2xl font-extrabold">₹{(slip.netSalary || 0).toLocaleString('en-IN')}</span>
        </div>

        <div className="flex gap-2 no-print">
          <button
            onClick={() => window.print()}
            className="flex-1 py-2.5 rounded-xl bg-[#16163B] hover:bg-navy-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" /> Download / Print PDF Salary Slip
          </button>
          <button onClick={onClose} className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
