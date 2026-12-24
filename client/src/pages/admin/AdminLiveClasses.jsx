import { useEffect, useState } from 'react';
import { Plus, Trash2, Video, ExternalLink, Radio } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function AdminLiveClasses() {
  const [classes, setClasses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    courseTitle: 'React JS Complete Course',
    category: 'Web Development',
    instructorName: 'Arjun Verma',
    meetLink: 'https://meet.google.com/new',
    scheduledAt: new Date(Date.now() + 3600000).toISOString().slice(0, 16),
    durationMinutes: 60,
    batchName: 'Evening Batch',
    center: 'Online (All Centers)',
    description: '',
    status: 'scheduled',
  });

  const load = () => api.get('/live-classes').then((r) => setClasses(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['live-classes']);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/live-classes', form);
    setShowForm(false);
    setForm({ ...form, title: '', description: '' });
    load();
  };

  const setStatus = async (id, status) => {
    await api.put(`/live-classes/${id}`, { status });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this Google Meet session?')) return;
    await api.delete(`/live-classes/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#16163B]">GMeet Online Classes ({classes.length})</h1>
          <p className="text-xs text-slate-500">Schedule Google Meet sessions, go live, and track attendance</p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Schedule GMeet Class
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 grid sm:grid-cols-2 gap-4">
          <input
            required
            placeholder="Class Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            required
            placeholder="Google Meet URL (https://meet.google.com/...)"
            value={form.meetLink}
            onChange={(e) => setForm({ ...form, meetLink: e.target.value })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          >
            {['Web Development', 'Data Science', 'Robotics & IoT', 'AI & Machine Learning', 'Digital Marketing', 'General STEAM'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            required
            placeholder="Instructor Name"
            value={form.instructorName}
            onChange={(e) => setForm({ ...form, instructorName: e.target.value })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="datetime-local"
            required
            value={form.scheduledAt}
            onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="number"
            required
            placeholder="Duration (Minutes)"
            value={form.durationMinutes}
            onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Session description / agenda..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <div className="sm:col-span-2 flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Publish Class</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 rounded-xl border text-xs font-bold">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">Class &amp; Mentor</th>
              <th className="p-4">Schedule</th>
              <th className="p-4">Google Meet</th>
              <th className="p-4">Attendees</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {classes.map((c) => (
              <tr key={c._id}>
                <td className="p-4">
                  <div className="font-bold text-[#16163B]">{c.title}</div>
                  <div className="text-xs text-slate-500">{c.instructorName} • {c.category}</div>
                </td>
                <td className="p-4 text-xs text-slate-600">
                  {new Date(c.scheduledAt).toLocaleString()} ({c.durationMinutes}m)
                </td>
                <td className="p-4">
                  <a
                    href={c.meetLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#4F35D6] hover:underline"
                  >
                    <Video className="w-3.5 h-3.5" /> Open Meet <ExternalLink className="w-3 h-3" />
                  </a>
                </td>
                <td className="p-4 text-xs font-bold">{c.attendees?.length || 0}</td>
                <td className="p-4">
                  <select
                    value={c.status}
                    onChange={(e) => setStatus(c._id, e.target.value)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-bold capitalize ${
                      c.status === 'live' ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-slate-200'
                    }`}
                  >
                    <option value="scheduled">scheduled</option>
                    <option value="live">live</option>
                    <option value="completed">completed</option>
                  </select>
                </td>
                <td className="p-4 flex items-center gap-2">
                  {c.status !== 'live' && (
                    <button
                      onClick={() => setStatus(c._id, 'live')}
                      className="p-2 rounded-lg bg-emerald-50 text-emerald-600"
                      title="Go Live Now"
                    >
                      <Radio className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => handleDelete(c._id)} className="p-2 rounded-lg bg-rose-50 text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
