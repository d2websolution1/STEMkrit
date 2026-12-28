import { useEffect, useState } from 'react';
import { Bell, Upload, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useRealtime } from '../../hooks/useRealtime';

export function StudentAssignments() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [links, setLinks] = useState({});
  const { showToast } = useToast();

  const load = () => api.get('/lms/assignments').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);
  useRealtime(load, ['assignments']);

  const submit = async (id) => {
    const url = (links[id] || '').trim();
    if (!url) return showToast('Enter your project/GitHub/Drive link first.', 'info');
    await api.post(`/lms/assignments/${id}/submit`, { submissionUrl: url, notes: 'Submitted via Student Portal' });
    showToast('Assignment submitted! +50 XP earned!');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">My Assignments</h1>
      <div className="space-y-4">
        {list.map((a) => {
          const mySub = a.submissions?.find((s) => s.student === user?._id);
          return (
            <div key={a._id} className="bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-3">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-[#4F35D6]">{a.courseTitle}</span>
                  <h2 className="font-extrabold text-base text-[#16163B]">{a.title}</h2>
                </div>
                <span className="text-xs font-bold text-slate-500">Due: {new Date(a.dueDate).toLocaleDateString()} • Max {a.maxMarks} Marks</span>
              </div>
              <p className="text-xs text-slate-600">{a.description}</p>
              {mySub ? (
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Submitted: {mySub.submissionUrl} {mySub.status === 'graded' ? `• Score: ${mySub.score}/${a.maxMarks}` : '(Pending Review)'}
                </div>
              ) : (
                <div className="flex gap-2 pt-1">
                  <input
                    value={links[a._id] || ''}
                    onChange={(e) => setLinks((p) => ({ ...p, [a._id]: e.target.value }))}
                    placeholder="Paste GitHub / Google Drive link..."
                    className="flex-1 px-4 py-2 rounded-xl border text-xs"
                  />
                  <button onClick={() => submit(a._id)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
                    <Upload className="w-3.5 h-3.5" /> Submit
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StudentNotifications() {
  const [items, setItems] = useState([]);
  const load = () => api.get('/lms/notifications').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);
  useRealtime(load, ['notifications']);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">Notifications &amp; Updates</h1>
      <div className="space-y-3">
        {items.map((n) => (
          <div key={n._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-[#4F35D6] flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm text-[#16163B]">{n.title}</div>
              <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
              <div className="text-[10px] text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
