import { useEffect, useState } from 'react';
import { ClipboardCheck, CheckCircle2, XCircle } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function AdminExamResults() {
  const [attempts, setAttempts] = useState([]);

  const load = () => api.get('/exams/attempts').then((r) => setAttempts(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['exams', 'exam-attempts']);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#16163B]">Examination Results ({attempts.length})</h1>
        <p className="text-xs text-slate-500">Live student exam submissions, scores, and pass/fail status</p>
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">Student</th>
              <th className="p-4">Question Paper</th>
              <th className="p-4">Score</th>
              <th className="p-4">Percentage</th>
              <th className="p-4">Result</th>
              <th className="p-4">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {attempts.map((a) => (
              <tr key={a._id}>
                <td className="p-4">
                  <div className="font-bold text-[#16163B]">{a.studentName}</div>
                  <div className="text-[11px] text-slate-500">{a.studentEmail}</div>
                </td>
                <td className="p-4">
                  <div className="font-semibold text-xs text-[#16163B]">{a.paperTitle}</div>
                  <div className="text-[11px] text-slate-400">{a.testSeriesTitle}</div>
                </td>
                <td className="p-4 font-extrabold text-[#4F35D6]">
                  {a.score} / {a.totalMarks}
                </td>
                <td className="p-4 font-bold">{a.percentage}%</td>
                <td className="p-4">
                  {a.passed ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-bold">
                      <XCircle className="w-3.5 h-3.5" /> Needs Retry
                    </span>
                  )}
                </td>
                <td className="p-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <ClipboardCheck className="w-3.5 h-3.5 text-slate-400" />
                    {new Date(a.createdAt).toLocaleString()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
