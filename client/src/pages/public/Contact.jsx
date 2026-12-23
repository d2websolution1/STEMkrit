import { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    type: 'contact',
    center: 'Noida',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/enquiries', form);
    setSubmitted(true);
    setForm({ name: '', email: '', phone: '', type: 'contact', center: 'Noida', subject: '', message: '' });
  };

  return (
    <div className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-50 text-[#4F35D6] text-xs font-bold">
            Contact &amp; Registration
          </span>
          <h1 className="text-3xl font-extrabold text-[#16163B]">Get in Touch with STEMkrit</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Have questions about our courses, ATL Lab school partnerships, or student admissions? Send us an enquiry and our counselors will respond within 24 hours.
          </p>

          <div className="space-y-4">
            {[
              { icon: MapPin, title: 'Headquarters', val: 'Plot 42, Sector 62, Noida, UP 201309' },
              { icon: Phone, title: 'Helpline', val: '+91 98110 45101' },
              { icon: Mail, title: 'Email', val: 'admissions@stemkrit.com' },
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-2xl p-4 shadow-card border border-slate-100 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-brand-50 text-[#4F35D6] flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase">{item.title}</div>
                  <div className="text-sm font-bold text-[#16163B]">{item.val}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl p-8 shadow-card border border-slate-100">
            {submitted ? (
              <div className="py-12 text-center space-y-3">
                <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
                <h2 className="text-xl font-extrabold text-[#16163B]">Enquiry Submitted!</h2>
                <p className="text-sm text-slate-500">Thank you for contacting STEMkrit. Our team will reach out shortly.</p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-xl font-extrabold text-[#16163B]">Enquiry / Registration Form</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Full Name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
                  />
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <input
                    placeholder="Phone Number"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
                  />
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
                  >
                    <option value="contact">General Enquiry</option>
                    <option value="registration">Academy Registration</option>
                    <option value="support">Lab Partnership</option>
                  </select>
                  <select
                    value={form.center}
                    onChange={(e) => setForm({ ...form, center: e.target.value })}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
                  >
                    <option value="Noida">Noida Center</option>
                    <option value="Gurugram">Gurugram Center</option>
                    <option value="Delhi">Delhi Center</option>
                    <option value="Lucknow">Lucknow Center</option>
                  </select>
                </div>
                <input
                  required
                  placeholder="Subject"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
                />
                <textarea
                  required
                  rows={4}
                  placeholder="Tell us about your interest..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
                />
                <button className="w-full py-3.5 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white font-bold text-sm shadow-soft transition">
                  Submit Enquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
