import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, GraduationCap, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const PROGRAMS = [
  { name: 'Full-Stack MERN Development', fee: 18000 },
  { name: 'Robotics & Arduino Mastery', fee: 15000 },
  { name: 'AI & Machine Learning Bootcamp', fee: 20000 },
  { name: 'Data Science & Python Program', fee: 14000 },
  { name: 'Digital Marketing Pro', fee: 10000 },
  { name: 'ATL Lab Annual Membership', fee: 12000 },
];

export default function Admission() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    studentName: '',
    email: '',
    phone: '',
    parentName: '',
    parentPhone: '',
    center: 'Noida',
    program: PROGRAMS[0].name,
    batch: 'Evening Batch',
    address: '',
    totalFee: PROGRAMS[0].fee,
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const handleProgramChange = (name) => {
    const found = PROGRAMS.find((p) => p.name === name);
    setForm((f) => ({ ...f, program: name, totalFee: found ? found.fee : 12000 }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/admissions/apply', form);
      setSubmitted(data);
      showToast(`Admission application submitted! ID: ${data.admissionNumber}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not submit application', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="py-16 hero-gradient min-h-[75vh] flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl border border-emerald-100 text-center space-y-5">
          <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto" />
          <h1 className="text-2xl font-extrabold text-[#16163B]">Application Received!</h1>
          <p className="text-sm text-slate-600">
            Your online admission form has been submitted to the <strong>{submitted.center} Center</strong>.
          </p>
          <div className="bg-brand-50 rounded-2xl p-5 space-y-2 text-left text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Admission Number</span>
              <span className="font-mono font-extrabold text-[#4F35D6]">{submitted.admissionNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Student Name</span>
              <span className="font-bold text-[#16163B]">{submitted.studentName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Program</span>
              <span className="font-bold text-[#16163B]">{submitted.program}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Estimated Fee</span>
              <span className="font-extrabold text-[#4F35D6]">₹{submitted.totalFee.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status</span>
              <span className="font-bold text-amber-600 uppercase">{submitted.status}</span>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/student/fees" className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
              Track Admission &amp; Fees
            </Link>
            <button onClick={() => setSubmitted(null)} className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold">
              New Application
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-brand-50 text-[#4F35D6] text-xs font-bold">
            <GraduationCap className="w-4 h-4" /> Online Admissions Open 2026
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#16163B]">
            Apply for Admission at STEMkrit
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Reserve your seat across our Noida, Gurugram, Delhi, or Lucknow campuses — or join our Live Online batch. Get instant admission tracking and digital fee receipts.
          </p>

          <div className="bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-4">
            <h3 className="font-extrabold text-sm text-[#16163B]">Program Fee Structure</h3>
            <div className="space-y-2.5 text-xs">
              {PROGRAMS.map((p) => (
                <div key={p.name} className="flex justify-between py-1.5 border-b border-slate-50 last:border-0">
                  <span className="font-semibold text-slate-700">{p.name}</span>
                  <span className="font-extrabold text-[#4F35D6]">₹{p.fee.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-emerald-700 bg-emerald-50 p-3 rounded-xl font-semibold">
              <ShieldCheck className="w-4 h-4 shrink-0" /> Easy installment plans available at every center.
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-7 sm:p-8 shadow-card border border-slate-100 space-y-4">
            <h2 className="text-xl font-extrabold text-[#16163B]">Student Admission Form</h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Student Full Name *</label>
                <input required placeholder="Enter full name" value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Email Address *</label>
                <input required type="email" placeholder="student@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Student Phone *</label>
                <input required placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Parent / Guardian Name</label>
                <input placeholder="Guardian name" value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Parent Phone</label>
                <input placeholder="+91 ..." value={form.parentPhone} onChange={(e) => setForm({ ...form, parentPhone: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-rose-500" /> Center</label>
                <select value={form.center} onChange={(e) => setForm({ ...form, center: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
                  {['Noida', 'Gurugram', 'Delhi', 'Lucknow'].map((c) => <option key={c} value={c}>{c} Center</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Program / Course *</label>
                <select value={form.program} onChange={(e) => handleProgramChange(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
                  {PROGRAMS.map((p) => <option key={p.name} value={p.name}>{p.name} (₹{p.fee.toLocaleString('en-IN')})</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Preferred Batch</label>
                <select value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
                  {['Morning Batch', 'Evening Batch', 'Weekend Batch', 'Online Live'].map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Address</label>
              <input placeholder="City, Sector, State" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Notes / Scholarship Request</label>
              <textarea rows={2} placeholder="Any questions or special request..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>

            <div className="p-4 rounded-2xl bg-brand-50 flex items-center justify-between">
              <span className="text-xs font-bold text-[#16163B]">Estimated Program Fee</span>
              <span className="text-xl font-extrabold text-[#4F35D6]">₹{form.totalFee.toLocaleString('en-IN')}</span>
            </div>

            <button
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white font-bold text-sm shadow-soft flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : <>Submit Admission Application <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
