import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Printer, Heart, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useRealtime } from '../../hooks/useRealtime';

export function StudentCourses() {
  const [courses, setCourses] = useState([]);
  const load = () => api.get('/student/dashboard').then((r) => setCourses(r.data.enrolledCourses));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['courses', 'orders', 'student']);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">My Enrolled Courses</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((item) => (
          <div key={item.course._id} className="bg-white rounded-2xl overflow-hidden shadow-card border border-slate-100">
            <img src={item.course.thumbnail} alt={item.course.title} className="w-full h-36 object-cover" />
            <div className="p-5 space-y-3">
              <h3 className="font-bold text-sm text-[#16163B]">{item.course.title}</h3>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-[#5B3CE6]" style={{ width: `${item.progress}%` }} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-500">{item.progress}% Complete</span>
                <Link to={`/student/learn/${item.course._id}`} className="font-bold text-[#4F35D6]">
                  Watch Lectures →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StudentOrders() {
  const [orders, setOrders] = useState([]);
  const load = () => api.get('/orders/my').then((r) => setOrders(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['orders']);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">My Orders</h1>
      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">Order #</th>
              <th className="p-4">Items</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="p-4 font-bold text-[#16163B]">{o.orderNumber}</td>
                <td className="p-4 text-xs text-slate-600">{o.items?.map((i) => i.title).join(', ')}</td>
                <td className="p-4 font-extrabold text-[#4F35D6]">₹{o.totalAmount}</td>
                <td className="p-4 text-xs font-bold text-emerald-600 capitalize">{o.orderStatus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StudentWishlist() {
  const [wishlist, setWishlist] = useState([]);
  const load = () => api.get('/student/dashboard').then((r) => setWishlist(r.data.user.wishlist || []));
  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    await api.post(`/student/wishlist/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">My Wishlist</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {wishlist.map((c) => (
          <div key={c._id} className="bg-white rounded-2xl overflow-hidden shadow-card border border-slate-100">
            <img src={c.thumbnail} alt={c.title} className="w-full h-36 object-cover" />
            <div className="p-4 space-y-2">
              <h3 className="font-bold text-sm text-[#16163B]">{c.title}</h3>
              <div className="flex items-center justify-between pt-2">
                <Link to={`/courses/${c.slug}`} className="text-xs font-bold text-[#4F35D6]">
                  View Course →
                </Link>
                <button onClick={() => remove(c._id)} className="text-rose-500 text-xs font-bold flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 fill-current" /> Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StudentCertificates() {
  const [certs, setCerts] = useState([]);
  const load = () => api.get('/student/certificates').then((r) => setCerts(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['certificates']);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">My Certificates</h1>
      <div className="grid md:grid-cols-2 gap-6">
        {certs.map((c) => (
          <div
            key={c._id}
            className="bg-white rounded-3xl p-8 border-4 border-brand-100 shadow-card space-y-4 text-center"
          >
            <Award className="w-12 h-12 text-[#4F35D6] mx-auto" />
            <div className="text-xs font-bold uppercase tracking-widest text-[#4F35D6]">
              STEMkrit STEAM Education Academy
            </div>
            <h2 className="text-xl font-extrabold text-[#16163B]">Certificate of Completion</h2>
            <p className="text-xs text-slate-500">This certifies that</p>
            <div className="text-2xl font-extrabold text-[#4F35D6]">{c.studentName}</div>
            <p className="text-xs text-slate-600">
              has successfully completed <strong>{c.courseTitle}</strong> with Grade <strong>{c.grade}</strong>.
            </p>
            <div className="text-[11px] font-mono text-slate-400">ID: {c.certificateId}</div>
            <div className="flex flex-wrap items-center justify-center gap-2 no-print">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
              >
                <Printer className="w-4 h-4" /> Download / Print
              </button>
              <Link
                to={`/verify/${c.certificateId}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 text-xs font-bold"
              >
                Verify Link →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StudentProfile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    center: user?.center || 'Noida',
    bio: user?.bio || '',
  });
  const [saved, setSaved] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    await api.put('/student/profile', form);
    await refreshUser();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">Personal Profile</h1>
      <form onSubmit={handleSave} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Full Name"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
        />
        <input
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          placeholder="Phone Number"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
        />
        <select
          value={form.center}
          onChange={(e) => setForm({ ...form, center: e.target.value })}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
        >
          {['Noida', 'Gurugram', 'Delhi', 'Lucknow'].map((c) => (
            <option key={c} value={c}>{c} Center</option>
          ))}
        </select>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder="Your STEAM Interests..."
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
        />
        <button className="px-6 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
          Save Profile
        </button>
        {saved && (
          <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4" /> Profile updated!
          </div>
        )}
      </form>
    </div>
  );
}

export function StudentSupport() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const load = () => api.get('/enquiries/my').then((r) => setTickets(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['enquiries']);

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/enquiries', {
      name: user.name,
      email: user.email,
      type: 'support',
      center: user.center || 'Noida',
      subject,
      message,
      user: user._id,
    });
    setSubject('');
    setMessage('');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#16163B]">Student Support</h1>
      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={submit} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
          <h2 className="font-bold text-base text-[#16163B]">Raise a Support Ticket</h2>
          <input
            required
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <textarea
            required
            rows={4}
            placeholder="Describe your issue or lab booking request..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
            Submit Ticket
          </button>
        </form>

        <div className="space-y-3">
          {tickets.map((t) => (
            <div key={t._id} className="bg-white rounded-2xl p-4 shadow-card border border-slate-100 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-bold text-sm text-[#16163B]">{t.subject}</span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-brand-50 text-[#4F35D6]">
                  {t.status}
                </span>
              </div>
              <p className="text-xs text-slate-600">{t.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
