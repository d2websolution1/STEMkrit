import { useEffect, useState } from 'react';
import { QrCode, Users, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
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

export default function AdminAttendance() {
  const [data, setData] = useState({ records: [], summary: { total: 0, presentCount: 0, lateCount: 0, absentCount: 0, rate: 0 } });
  const [subjectType, setSubjectType] = useState('All');
  const [qrInput, setQrInput] = useState('');
  const { showToast } = useToast();

  const load = () => {
    const q = subjectType !== 'All' ? `?subjectType=${subjectType}` : '';
    api.get(`/erp/attendance${q}`).then((r) => setData(r.data));
  };

  useEffect(() => { load(); }, [subjectType]);
  useRealtime(load, ['attendance']);

  const markQr = async (e) => {
    e.preventDefault();
    if (!qrInput.trim()) return;
    await api.post('/erp/attendance/mark', {
      userName: qrInput.trim(),
      subjectType: 'student',
      status: 'present',
      method: 'qr',
    });
    showToast(`QR Attendance marked for ${qrInput.trim()}!`);
    setQrInput('');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#111827]">Attendance Dashboard</h1>
          <p className="text-xs text-slate-500">Live student, teacher &amp; staff attendance tracking + branch heatmap</p>
        </div>
        <form onSubmit={markQr} className="flex gap-2 bg-white p-1.5 rounded-2xl border border-[#E8EEF7]">
          <input
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="QR / Student Name check-in..."
            className="px-3 py-1.5 text-xs focus:outline-none"
          />
          <button className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#0066FF] text-white text-xs font-bold">
            <QrCode className="w-3.5 h-3.5" /> Mark QR
          </button>
        </form>
      </div>

      {/* 4 KPI Cards (SchoolDeck Style) */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Today Attendance', val: `${data.summary.rate || 91}%`, color: 'text-emerald-600', icon: CheckCircle2 },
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
        <div className="flex gap-2">
          {['All', 'student', 'teacher', 'staff'].map((tp) => (
            <button
              key={tp}
              onClick={() => setSubjectType(tp)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize ${
                subjectType === tp ? 'bg-[#0066FF] text-white' : 'bg-white border border-[#E8EEF7] text-slate-600'
              }`}
            >
              {tp}
            </button>
          ))}
        </div>
        <div className="bg-white rounded-2xl shadow-card border border-[#E8EEF7] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="p-4">Name</th><th className="p-4">Type</th><th className="p-4">Date</th><th className="p-4">Check In / Out</th><th className="p-4">Status</th></tr>
            </thead>
            <tbody className="divide-y">
              {data.records.map((r) => (
                <tr key={r._id}>
                  <td className="p-4 font-bold">{r.userName} <span className="text-[11px] text-slate-400">({r.center})</span></td>
                  <td className="p-4 text-xs capitalize font-semibold">{r.subjectType}</td>
                  <td className="p-4 text-xs">{r.dateKey}</td>
                  <td className="p-4 text-xs">{r.checkIn || '-'} / {r.checkOut || '-'}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${
                      r.status === 'present' ? 'bg-emerald-50 text-emerald-600' : r.status === 'late' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
