import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function AdminUsers({ role = 'student' }) {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', center: 'Noida', specialty: 'Robotics & AI' });

  const load = () => api.get(`/admin/users?role=${role}`).then((r) => setUsers(r.data));
  useEffect(() => {
    load();
  }, [role]);
  useRealtime(load, ['users', 'orders']);

  const addInstructor = async (e) => {
    e.preventDefault();
    await api.post('/admin/instructors', form);
    setShowForm(false);
    setForm({ name: '', email: '', phone: '', center: 'Noida', specialty: 'Robotics & AI' });
    load();
  };

  const removeUser = async (id) => {
    if (!confirm('Remove this user?')) return;
    await api.delete(`/admin/users/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#16163B] capitalize">Manage {role}s</h1>
          <p className="text-xs text-slate-500">View and manage registered {role} accounts</p>
        </div>
        {role === 'instructor' && (
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" /> Add Instructor
          </button>
        )}
      </div>

      {showForm && role === 'instructor' && (
        <form onSubmit={addInstructor} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 grid sm:grid-cols-2 gap-4">
          <input
            required
            placeholder="Instructor Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            placeholder="Specialty"
            value={form.specialty}
            onChange={(e) => setForm({ ...form, specialty: e.target.value })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <select
            value={form.center}
            onChange={(e) => setForm({ ...form, center: e.target.value })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          >
            {['Noida', 'Gurugram', 'Delhi', 'Lucknow'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <div className="sm:col-span-2 flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Save Instructor</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Center</th>
              <th className="p-4">{role === 'instructor' ? 'Specialty' : 'Enrolled Courses'}</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="p-4 font-bold text-[#16163B]">{u.name}</td>
                <td className="p-4 text-xs text-slate-600">{u.email}</td>
                <td className="p-4 text-xs font-semibold text-[#4F35D6]">{u.center}</td>
                <td className="p-4 text-xs text-slate-600">
                  {role === 'instructor' ? u.specialty || 'STEAM' : `${u.enrolledCourses?.length || 0} Courses`}
                </td>
                <td className="p-4">
                  <button onClick={() => removeUser(u._id)} className="p-2 rounded-lg bg-rose-50 text-rose-600">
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
