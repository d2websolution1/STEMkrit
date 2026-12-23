import { useEffect, useState } from 'react';
import { Award, CheckCircle2, MapPin, Cpu, Plus, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export function AdminLocations() {
  const [locations, setLocations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    city: '',
    state: '',
    address: '',
    phone: '',
    email: '',
    centerHead: '',
    labsAvailable: ['ATL Lab', 'ICT Lab', 'STEAM Lab'],
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80',
  });

  const load = () => api.get('/locations').then((r) => setLocations(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['locations']);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/locations', form);
    setShowForm(false);
    setForm({
      city: '',
      state: '',
      address: '',
      phone: '',
      email: '',
      centerHead: '',
      labsAvailable: ['ATL Lab', 'ICT Lab', 'STEAM Lab'],
      image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80',
    });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this academy location?')) return;
    await api.delete(`/locations/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-[#16163B]">Manage Academy Locations ({locations.length})</h1>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Add Location
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 grid sm:grid-cols-2 gap-4">
          <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <input required placeholder="Full Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <input required type="email" placeholder="Center Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <input placeholder="Center Head" value={form.centerHead} onChange={(e) => setForm({ ...form, centerHead: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <div className="sm:col-span-2 flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Save Location</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        {locations.map((loc) => (
          <div key={loc._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <div className="font-extrabold text-base text-[#16163B] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-500" /> {loc.city}, {loc.state}
              </div>
              <button onClick={() => handleDelete(loc._id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">{loc.address}</p>
            <div className="text-xs text-slate-500">
              Head: <strong>{loc.centerHead}</strong> • Students: <strong>{loc.studentsCount}</strong>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminLabs() {
  const [labs, setLabs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    subtitle: '',
    type: 'ATL',
    description: '',
    capacity: 30,
    equipmentText: '3D Printers, Robotics Stations',
    centersText: 'Noida, Gurugram, Delhi, Lucknow',
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
  });

  const load = () => api.get('/labs').then((r) => setLabs(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['labs']);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/labs', {
      name: form.name,
      subtitle: form.subtitle,
      type: form.type,
      description: form.description,
      capacity: Number(form.capacity),
      equipment: form.equipmentText.split(',').map((s) => s.trim()).filter(Boolean),
      centers: form.centersText.split(',').map((s) => s.trim()).filter(Boolean),
      image: form.image,
    });
    setShowForm(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this lab?')) return;
    await api.delete(`/labs/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-[#16163B]">Manage ATL, ICT &amp; STEAM Labs ({labs.length})</h1>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Add Lab
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 grid sm:grid-cols-2 gap-4">
          <input required placeholder="Lab Name (e.g. Robotics Lab)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <input required placeholder="Subtitle (e.g. Prototyping Hub)" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
            <option value="ATL">ATL</option>
            <option value="ICT">ICT</option>
            <option value="STEAM">STEAM</option>
          </select>
          <input type="number" required placeholder="Capacity" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <input placeholder="Equipment (comma separated)" value={form.equipmentText} onChange={(e) => setForm({ ...form, equipmentText: e.target.value })} className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <textarea required rows={2} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <div className="sm:col-span-2 flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Save Lab</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid md:grid-cols-3 gap-5">
        {labs.map((lab) => (
          <div key={lab._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-extrabold text-[#16163B]">
                <Cpu className="w-5 h-5 text-[#4F35D6]" /> {lab.name}
              </div>
              <button onClick={() => handleDelete(lab._id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs font-semibold text-slate-400">({lab.subtitle})</div>
            <p className="text-xs text-slate-600">{lab.description}</p>
            <div className="text-xs font-semibold text-[#4F35D6]">
              Centers: {lab.centers?.join(', ')} • Capacity: {lab.capacity}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCertificates() {
  const [certs, setCerts] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ studentId: '', courseId: '', grade: 'A+' });

  const load = () => {
    api.get('/admin/certificates').then((r) => setCerts(r.data));
    api.get('/admin/users?role=student').then((r) => {
      setStudents(r.data);
      if (r.data[0] && !form.studentId) setForm((f) => ({ ...f, studentId: r.data[0]._id }));
    });
    api.get('/courses').then((r) => {
      setCourses(r.data);
      if (r.data[0] && !form.courseId) setForm((f) => ({ ...f, courseId: r.data[0]._id }));
    });
  };
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['certificates']);

  const issueCert = async (e) => {
    e.preventDefault();
    await api.post('/admin/certificates', form);
    setShowForm(false);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-[#16163B]">Certificates &amp; Reports</h1>
        <div className="flex gap-2 no-print">
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" /> Issue Certificate
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-[#16163B] text-xs font-bold"
          >
            Print Report
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={issueCert} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 grid sm:grid-cols-3 gap-4">
          <select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
            {students.map((s) => (
              <option key={s._id} value={s._id}>{s.name}</option>
            ))}
          </select>
          <select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
            {courses.map((c) => (
              <option key={c._id} value={c._id}>{c.title}</option>
            ))}
          </select>
          <input placeholder="Grade" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <div className="sm:col-span-3 flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Issue Now</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">Certificate ID</th>
              <th className="p-4">Student</th>
              <th className="p-4">Course</th>
              <th className="p-4">Grade</th>
              <th className="p-4">Issued</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {certs.map((c) => (
              <tr key={c._id}>
                <td className="p-4 font-mono text-xs font-bold text-[#4F35D6] flex items-center gap-1.5">
                  <Award className="w-4 h-4" /> {c.certificateId}
                </td>
                <td className="p-4 font-bold text-[#16163B]">{c.studentName}</td>
                <td className="p-4 text-xs text-slate-600">{c.courseTitle}</td>
                <td className="p-4 text-xs font-bold text-emerald-600">{c.grade}</td>
                <td className="p-4 text-xs text-slate-500">{new Date(c.issuedAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const load = () => api.get('/enquiries').then((r) => setEnquiries(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['enquiries']);

  const resolve = async (id) => {
    await api.put(`/enquiries/${id}/resolve`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">Contact Enquiries &amp; Support</h1>
      <div className="space-y-3">
        {enquiries.map((e) => (
          <div key={e._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-[#16163B]">{e.subject}</span>
                <span className="px-2 py-0.5 rounded-md bg-brand-50 text-[#4F35D6] text-[10px] font-bold uppercase">
                  {e.type}
                </span>
              </div>
              <p className="text-xs text-slate-600">{e.message}</p>
              <div className="text-[11px] text-slate-400">
                {e.name} ({e.email}) • {e.center} Center
              </div>
            </div>
            {e.status === 'resolved' ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                <CheckCircle2 className="w-4 h-4" /> Resolved
              </span>
            ) : (
              <button
                onClick={() => resolve(e._id)}
                className="px-3.5 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
              >
                Mark Resolved
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
