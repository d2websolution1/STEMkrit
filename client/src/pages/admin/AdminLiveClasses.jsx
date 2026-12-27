import { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Video,
  ExternalLink,
  Radio,
  Copy,
  Share2,
  Edit3,
  Users,
  Sparkles,
  AlertCircle,
  X,
} from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';
import { useToast } from '../../context/ToastContext';

function toLocalInputValue(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date(Date.now() + 3600000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function makeInstantRoomUrl(title = 'class') {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 22) || 'session';
  const rand = Math.random().toString(36).slice(2, 7);
  return `https://meet.jit.si/STEMkrit-${slug}-${rand}`;
}

const emptyForm = () => ({
  title: '',
  courseTitle: 'General STEAM Session',
  category: 'Web Development',
  instructorName: 'Arjun Verma',
  meetLink: '',
  scheduledAt: toLocalInputValue(Date.now() + 30 * 60 * 1000),
  durationMinutes: 60,
  batchName: 'Evening Batch',
  center: 'Online (All Centers)',
  description: '',
  status: 'scheduled',
});

export default function AdminLiveClasses() {
  const [classes, setClasses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [attendeesModal, setAttendeesModal] = useState(null);
  const { showToast } = useToast();

  const load = () => {
    api
      .get('/live-classes')
      .then((r) => setClasses(r.data))
      .catch(() => showToast('Failed to load live classes', 'error'));
  };

  useEffect(() => {
    load();
  }, []);

  useRealtime(load, ['live-classes']);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const rawLink = form.meetLink.trim();
    if (!rawLink) {
      setError('Please paste your Google Meet URL or click "Generate Instant Room" so students can join the exact same meeting.');
      return;
    }
    if (/meet\.google\.com\/new/i.test(rawLink)) {
      setError('Do NOT paste meet.google.com/new — it creates a separate empty meeting for each student. Click "Create Google Meet" to get your real room code (e.g. abc-defg-hij) and paste it here, or click "Generate Instant Room".');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        durationMinutes: Number(form.durationMinutes) || 60,
      };
      if (editingId) {
        await api.put(`/live-classes/${editingId}`, payload);
        showToast('Live class updated successfully!');
      } else {
        await api.post('/live-classes', payload);
        showToast('Live class published! Students can now join.');
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm());
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save live class. Please check the meeting URL.');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (cls) => {
    setError('');
    setEditingId(cls._id);
    setForm({
      title: cls.title || '',
      courseTitle: cls.courseTitle || 'General STEAM Session',
      category: cls.category || 'Web Development',
      instructorName: cls.instructorName || '',
      meetLink: cls.meetLink || '',
      scheduledAt: toLocalInputValue(cls.scheduledAt),
      durationMinutes: cls.durationMinutes || 60,
      batchName: cls.batchName || 'Evening Batch',
      center: cls.center || 'Online (All Centers)',
      description: cls.description || '',
      status: cls.status || 'scheduled',
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setStatus = async (id, status) => {
    try {
      await api.put(`/live-classes/${id}`, { status });
      showToast(status === 'live' ? 'Class is now LIVE for all students!' : `Status updated to ${status}`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this live class?')) return;
    try {
      await api.delete(`/live-classes/${id}`);
      showToast('Live class deleted');
      load();
    } catch {
      showToast('Failed to delete live class', 'error');
    }
  };

  const copyInvite = async (cls) => {
    const invite = `🎓 STEMkrit Live Class Invite\n📌 Topic: ${cls.title}\n👨‍🏫 Mentor: ${cls.instructorName}\n🕒 Time: ${new Date(cls.scheduledAt).toLocaleString()} (${cls.durationMinutes} mins)\n🔗 Join Meeting: ${cls.meetLink}`;
    try {
      await navigator.clipboard.writeText(invite);
      showToast('Student invite message & meeting link copied!');
    } catch {
      showToast(cls.meetLink, 'info');
    }
  };

  const shareWhatsApp = (cls) => {
    const text = `🎓 *STEMkrit Live Class*\n📌 *${cls.title}*\n👨‍🏫 Mentor: ${cls.instructorName}\n🕒 ${new Date(cls.scheduledAt).toLocaleString()} (${cls.durationMinutes} mins)\n\n🔗 Join Meeting: ${cls.meetLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#16163B]">GMeet Online Classes ({classes.length})</h1>
          <p className="text-xs text-slate-500">
            Schedule real Google Meet or Instant Video rooms, share invite links, and track student attendance
          </p>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setError('');
            setForm(emptyForm());
            setShowForm((s) => !s);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white text-xs font-bold shadow-soft transition"
        >
          <Plus className="w-4 h-4" /> Schedule Live Class
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-card border border-brand-100 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-[#16163B]">
              {editingId ? 'Edit Live Class' : 'Schedule New Live Class'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Meeting Link Helper Bar */}
          <div className="bg-brand-50/70 border border-brand-100 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-extrabold text-[#16163B]">
                Meeting Room Link <span className="text-rose-500">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://meet.google.com/new"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[#16163B] text-[11px] font-bold hover:border-[#4F35D6]"
                >
                  <Video className="w-3.5 h-3.5 text-emerald-600" /> 1. Create Google Meet <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const url = makeInstantRoomUrl(form.title || 'stemkrit-class');
                    setForm((f) => ({ ...f, meetLink: url }));
                    setError('');
                    showToast('Instant shared video room generated! Ready to publish.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4F35D6] text-white text-[11px] font-bold hover:bg-[#4128B8]"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Generate Instant Room (No Login)
                </button>
              </div>
            </div>
            <input
              required
              placeholder="Paste actual Google Meet link (e.g. https://meet.google.com/abc-defg-hij) or use Instant Room"
              value={form.meetLink}
              onChange={(e) => {
                setForm({ ...form, meetLink: e.target.value });
                setError('');
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
            />
            <p className="text-[11px] text-slate-600">
              <strong>Tip:</strong> For Google Meet, click <em>&ldquo;1. Create Google Meet&rdquo;</em>, copy the real URL (like <code className="font-bold">https://meet.google.com/xyz-abcd-pqr</code>) from your browser, and paste it above. Or click <em>&ldquo;Generate Instant Room&rdquo;</em> to get a ready-to-share live video room right now!
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Class Title *</label>
              <input
                required
                placeholder="e.g. React Hooks Live Intro"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
              >
                {['Web Development', 'Data Science', 'Robotics & IoT', 'AI & Machine Learning', 'Digital Marketing', 'General STEAM'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Instructor / Mentor *</label>
              <input
                required
                placeholder="Instructor Name"
                value={form.instructorName}
                onChange={(e) => setForm({ ...form, instructorName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Batch Name</label>
              <input
                placeholder="e.g. Evening Batch"
                value={form.batchName}
                onChange={(e) => setForm({ ...form, batchName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Date &amp; Time *</label>
              <input
                type="datetime-local"
                required
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Duration (mins)</label>
                <input
                  type="number"
                  min={5}
                  required
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Initial Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="live">Live Now</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600">Agenda / Description</label>
            <textarea
              rows={2}
              placeholder="What will students learn in this session?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white text-xs font-bold shadow-soft disabled:opacity-60"
            >
              {saving ? 'Publishing...' : editingId ? 'Update Class' : 'Publish Class'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Classes Table */}
      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">Class &amp; Mentor</th>
              <th className="p-4">Schedule</th>
              <th className="p-4">Meeting Link &amp; Share</th>
              <th className="p-4">Attendees</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {classes.map((c) => (
              <tr key={c._id} className="hover:bg-slate-50/60">
                <td className="p-4">
                  <div className="font-bold text-[#16163B]">{c.title}</div>
                  <div className="text-xs text-slate-500">
                    {c.instructorName} • {c.category} • {c.batchName}
                  </div>
                </td>
                <td className="p-4 text-xs text-slate-600 whitespace-nowrap">
                  {new Date(c.scheduledAt).toLocaleString()} ({c.durationMinutes}m)
                </td>
                <td className="p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={c.meetLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-50 text-xs font-bold text-[#4F35D6] hover:bg-brand-100"
                    >
                      <Video className="w-3.5 h-3.5" /> Start / Open <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      onClick={() => copyInvite(c)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
                      title="Copy invite message"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                    <button
                      onClick={() => shareWhatsApp(c)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100"
                      title="Share on WhatsApp"
                    >
                      <Share2 className="w-3 h-3" /> Share
                    </button>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 mt-1 truncate max-w-[260px]">
                    {c.meetLink}
                  </div>
                </td>
                <td className="p-4">
                  <button
                    onClick={() => setAttendeesModal(c)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-600 text-xs font-bold hover:bg-indigo-100"
                  >
                    <Users className="w-3.5 h-3.5" /> {c.attendees?.length || 0} Joined
                  </button>
                </td>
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
                <td className="p-4">
                  <div className="flex items-center gap-1.5">
                    {c.status !== 'live' && (
                      <button
                        onClick={() => setStatus(c._id, 'live')}
                        className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                        title="Go Live Now"
                      >
                        <Radio className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => openEdit(c)}
                      className="p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
                      title="Edit Class / Update Link"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(c._id)}
                      className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Attendees Modal */}
      {attendeesModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-[#16163B]">
                Attendees: {attendeesModal.title}
              </h3>
              <button onClick={() => setAttendeesModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            {attendeesModal.attendees?.length ? (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {attendeesModal.attendees.map((att, idx) => (
                  <div key={att._id || idx} className="p-3 rounded-xl bg-slate-50 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-[#16163B]">{att.name || 'Student'}</div>
                      <div className="text-slate-500">{att.email || ''}</div>
                    </div>
                    <span className="font-semibold text-[#4F35D6]">{att.center || ''}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-slate-500 text-center py-6">
                No students have joined yet. Share the invite link!
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
