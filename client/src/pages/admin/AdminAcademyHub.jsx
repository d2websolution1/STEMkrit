import { useEffect, useState } from 'react';
import { Plus, Trash2, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

export function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: '', type: 'Workshop', description: '', date: '', center: 'Noida', price: 0, seats: 50, status: 'upcoming' });
  const { showToast } = useToast();
  const load = () => api.get('/academy/events').then((r) => setEvents(r.data));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    await api.post('/academy/events', form);
    showToast('Event published & students notified!');
    setForm({ title: '', type: 'Workshop', description: '', date: '', center: 'Noida', price: 0, seats: 50, status: 'upcoming' });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">Events &amp; Workshops Management</h1>
      <form onSubmit={add} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 grid sm:grid-cols-3 gap-3">
        <input required placeholder="Event Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm">
          {['Workshop', 'Competition', 'Bootcamp', 'Seminar', 'Hackathon'].map((t) => <option key={t}>{t}</option>)}
        </select>
        <input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <select value={form.center} onChange={(e) => setForm({ ...form, center: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm">
          {['Noida', 'Gurugram', 'Delhi', 'Lucknow'].map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="number" placeholder="Fee (0=Free)" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input required placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <button className="sm:col-span-3 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">+ Publish Event &amp; Notify</button>
      </form>
      <div className="bg-white rounded-2xl shadow-card border overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-4">Event</th><th className="p-4">Date</th><th className="p-4">Registrations</th><th className="p-4">Action</th></tr></thead>
          <tbody className="divide-y">
            {events.map((ev) => (
              <tr key={ev._id}>
                <td className="p-4 font-bold">{ev.title} <span className="text-xs text-[#4F35D6]">({ev.type})</span></td>
                <td className="p-4 text-xs">{new Date(ev.date).toLocaleDateString()} • {ev.center}</td>
                <td className="p-4 text-xs font-bold text-emerald-600">{ev.registrations?.length || 0} / {ev.seats}</td>
                <td className="p-4"><button onClick={async () => { await api.delete(`/academy/events/${ev._id}`); load(); }} className="p-2 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminMarketing() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({ code: '', description: '', discountPercent: 15, maxDiscount: 1000, minAmount: 499 });
  const { showToast } = useToast();
  const load = () => api.get('/academy/coupons').then((r) => setCoupons(r.data));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    await api.post('/academy/coupons', form);
    showToast('Coupon created!');
    setForm({ code: '', description: '', discountPercent: 15, maxDiscount: 1000, minAmount: 499 });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">Marketing &amp; Discount Coupons</h1>
      <form onSubmit={add} className="bg-white rounded-2xl p-6 shadow-card border grid sm:grid-cols-4 gap-3">
        <input required placeholder="CODE (e.g. DIWALI25)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="px-3.5 py-2.5 rounded-xl border text-sm font-mono uppercase" />
        <input required type="number" min={1} max={90} placeholder="Discount %" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input type="number" placeholder="Min Order (₹)" value={form.minAmount} onChange={(e) => setForm({ ...form, minAmount: Number(e.target.value) })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <button className="sm:col-span-4 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold inline-flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Create Coupon</button>
      </form>
      <div className="grid sm:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c._id} className="bg-white rounded-2xl p-5 shadow-card border flex items-center justify-between">
            <div>
              <div className="font-mono font-extrabold text-lg text-[#4F35D6]">{c.code}</div>
              <div className="text-xs font-bold">{c.discountPercent}% OFF • Min ₹{c.minAmount}</div>
              <div className="text-[11px] text-slate-400">Used {c.usedCount} times</div>
            </div>
            <button onClick={async () => { await api.delete(`/academy/coupons/${c._id}`); load(); }} className="p-2 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminProjectsModeration() {
  const [projects, setProjects] = useState([]);
  const { showToast } = useToast();
  const load = () => api.get('/academy/projects').then((r) => setProjects(r.data));
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    await api.put(`/academy/projects/${id}/status`, { status });
    showToast(`Project ${status}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">Student Project Showcase Moderation</h1>
      <div className="grid md:grid-cols-2 gap-4">
        {projects.map((p) => (
          <div key={p._id} className="bg-white rounded-2xl p-5 shadow-card border space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-bold text-sm text-[#16163B]">{p.title}</div>
                <div className="text-xs text-slate-500">By {p.studentName} • {p.category}</div>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${p.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : p.status === 'rejected' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'}`}>{p.status}</span>
            </div>
            <p className="text-xs text-slate-600">{p.description}</p>
            <div className="flex gap-2">
              <button onClick={() => setStatus(p._id, 'approved')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"><CheckCircle2 className="w-3.5 h-3.5" /> Approve</button>
              <button onClick={() => setStatus(p._id, 'rejected')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold"><XCircle className="w-3.5 h-3.5" /> Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminAssignments() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ title: '', courseTitle: 'React JS Complete Course', description: '', dueDate: '', maxMarks: 100 });
  const { showToast } = useToast();
  const load = () => api.get('/lms/assignments').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    await api.post('/lms/assignments', form);
    showToast('Assignment published & students notified!');
    setForm({ title: '', courseTitle: 'React JS Complete Course', description: '', dueDate: '', maxMarks: 100 });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">Assignments &amp; Grading</h1>
      <form onSubmit={add} className="bg-white rounded-2xl p-6 shadow-card border grid sm:grid-cols-2 gap-3">
        <input required placeholder="Assignment Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input required type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input placeholder="Course Name" value={form.courseTitle} onChange={(e) => setForm({ ...form, courseTitle: e.target.value })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <input type="number" placeholder="Max Marks" value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: Number(e.target.value) })} className="px-3.5 py-2.5 rounded-xl border text-sm" />
        <textarea required rows={2} placeholder="Instructions..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border text-sm" />
        <button className="sm:col-span-2 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">+ Create Assignment</button>
      </form>
      <div className="space-y-4">
        {list.map((a) => (
          <div key={a._id} className="bg-white rounded-2xl p-5 shadow-card border space-y-2">
            <div className="flex justify-between">
              <div className="font-bold text-sm">{a.title} <span className="text-xs text-[#4F35D6]">({a.courseTitle})</span></div>
              <span className="text-xs font-bold text-slate-500">Due: {new Date(a.dueDate).toLocaleDateString()} • {a.submissions?.length || 0} Submissions</span>
            </div>
            <p className="text-xs text-slate-600">{a.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsLogs() {
  const [settings, setSettings] = useState(null);
  const [logs, setLogs] = useState([]);
  const { showToast } = useToast();

  useEffect(() => {
    api.get('/academy/settings').then((r) => setSettings(r.data));
    api.get('/academy/activity-logs').then((r) => setLogs(r.data));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    await api.put('/academy/settings', settings);
    showToast('Website settings saved & synced live!');
  };

  if (!settings) return <div className="p-10 text-slate-500">Loading settings...</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold text-[#16163B]">Website Settings &amp; Security Audit Logs</h1>
      <form onSubmit={save} className="bg-white rounded-3xl p-6 shadow-card border space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 flex items-center gap-3">
            <input type="checkbox" checked={settings.announcementActive} onChange={(e) => setSettings({ ...settings, announcementActive: e.target.checked })} className="accent-[#4F35D6]" />
            <label className="text-xs font-bold">Show Live Top Announcement Banner on Website</label>
          </div>
          <input value={settings.announcementText} onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })} placeholder="Announcement text" className="sm:col-span-2 px-4 py-2.5 rounded-xl border text-sm" />
          <input value={settings.seoTitle} onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })} placeholder="SEO Meta Title" className="px-4 py-2.5 rounded-xl border text-sm" />
          <input value={settings.contactEmail} onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })} placeholder="Contact Email" className="px-4 py-2.5 rounded-xl border text-sm" />
          <textarea rows={2} value={settings.aboutMission} onChange={(e) => setSettings({ ...settings, aboutMission: e.target.value })} placeholder="Academy Mission" className="sm:col-span-2 px-4 py-2.5 rounded-xl border text-sm" />
        </div>
        <button className="px-6 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Save Website Settings</button>
      </form>

      <div className="bg-white rounded-3xl p-6 shadow-card border space-y-3">
        <div className="font-extrabold text-sm text-[#16163B] flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-500" /> Admin Activity &amp; Security Logs</div>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {logs.length === 0 ? (
            <div className="text-xs text-slate-400">No admin changes logged yet.</div>
          ) : (
            logs.map((l) => (
              <div key={l._id} className="p-2.5 rounded-xl bg-slate-50 flex justify-between text-xs">
                <span><strong>{l.actorName}</strong> {l.action} <strong>{l.resource}</strong> — {l.details}</span>
                <span className="text-slate-400">{new Date(l.createdAt).toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
