import { useEffect, useState } from 'react';
import { Plus, Trash2, Video, Edit3 } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [lectureCourse, setLectureCourse] = useState(null);
  const [lectureForm, setLectureForm] = useState({ moduleTitle: 'Module 1', title: '', duration: '15:00', videoUrl: '' });
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    description: '',
    category: 'Web Development',
    level: 'Beginner',
    price: 999,
    originalPrice: 1999,
    instructorName: 'Arjun Verma',
    duration: '8 Weeks',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
  });

  const load = () => api.get('/courses').then((r) => setCourses(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['courses']);

  const handleSave = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/courses/${editingId}`, form);
    } else {
      await api.post('/courses', form);
    }
    setShowForm(false);
    setEditingId(null);
    load();
  };

  const handleAddLecture = async (e) => {
    e.preventDefault();
    await api.post(`/courses/${lectureCourse._id}/lectures`, lectureForm);
    setLectureCourse(null);
    setLectureForm({ moduleTitle: 'Module 1', title: '', duration: '15:00', videoUrl: '' });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this course?')) return;
    await api.delete(`/courses/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#16163B]">Manage Courses &amp; Video Lectures</h1>
          <p className="text-xs text-slate-500">Add, edit, delete courses and upload video lectures</p>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setShowForm((s) => !s);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Add Course
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
          <h2 className="font-bold text-base text-[#16163B]">{editingId ? 'Edit Course' : 'New Course'}</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Course Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            >
              {['Web Development', 'Data Science', 'Robotics & IoT', 'AI & Machine Learning', 'Digital Marketing'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              required
              placeholder="Subtitle"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="number"
              required
              placeholder="Price (INR)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <textarea
            required
            rows={3}
            placeholder="Course Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <div className="flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Save Course</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 rounded-xl border text-xs font-bold">
              Cancel
            </button>
          </div>
        </form>
      )}

      {lectureCourse && (
        <form onSubmit={handleAddLecture} className="bg-brand-50 rounded-2xl p-6 border border-brand-200 space-y-3">
          <h3 className="font-bold text-sm text-[#16163B]">Upload Video Lecture to: {lectureCourse.title}</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Module Title"
              value={lectureForm.moduleTitle}
              onChange={(e) => setLectureForm({ ...lectureForm, moduleTitle: e.target.value })}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm"
            />
            <input
              required
              placeholder="Lecture Title"
              value={lectureForm.title}
              onChange={(e) => setLectureForm({ ...lectureForm, title: e.target.value })}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm"
            />
            <input
              placeholder="Duration (e.g. 14:30)"
              value={lectureForm.duration}
              onChange={(e) => setLectureForm({ ...lectureForm, duration: e.target.value })}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm"
            />
            <input
              placeholder="Video Stream URL (.mp4)"
              value={lectureForm.videoUrl}
              onChange={(e) => setLectureForm({ ...lectureForm, videoUrl: e.target.value })}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Add Video Lecture</button>
            <button type="button" onClick={() => setLectureCourse(null)} className="px-4 py-2 rounded-xl bg-white text-xs font-bold">
              Close
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">Course</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Lectures</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {courses.map((c) => {
              const lessonCount = c.modules?.reduce((s, m) => s + m.lessons.length, 0) || 0;
              return (
                <tr key={c._id} className="hover:bg-slate-50/50">
                  <td className="p-4 font-bold text-[#16163B]">{c.title}</td>
                  <td className="p-4 text-xs text-slate-600">{c.category}</td>
                  <td className="p-4 font-bold text-[#4F35D6]">₹{c.price}</td>
                  <td className="p-4 text-xs text-slate-600">{lessonCount} Videos</td>
                  <td className="p-4 flex items-center gap-2">
                    <button
                      onClick={() => setLectureCourse(c)}
                      className="p-2 rounded-lg bg-brand-50 text-[#4F35D6] hover:bg-brand-100"
                      title="Add Video Lecture"
                    >
                      <Video className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setEditingId(c._id);
                        setForm({
                          title: c.title,
                          subtitle: c.subtitle,
                          description: c.description,
                          category: c.category,
                          level: c.level,
                          price: c.price,
                          originalPrice: c.originalPrice,
                          instructorName: c.instructorName,
                          duration: c.duration,
                          thumbnail: c.thumbnail,
                        });
                        setShowForm(true);
                      }}
                      className="p-2 rounded-lg bg-slate-100 text-slate-700"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(c._id)}
                      className="p-2 rounded-lg bg-rose-50 text-rose-600"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
