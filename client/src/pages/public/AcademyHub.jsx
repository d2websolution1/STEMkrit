import { useEffect, useState } from 'react';
import { Calendar, MapPin, Users, Heart, Briefcase, Award, ExternalLink, Plus } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { useRealtime } from '../../hooks/useRealtime';

export function EventsPage() {
  const [events, setEvents] = useState([]);
  const [regModal, setRegModal] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', center: 'Noida' });
  const { showToast } = useToast();

  const load = () => api.get('/academy/events').then((r) => setEvents(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['events']);

  const register = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/academy/events/${regModal._id}/register`, form);
      showToast('Registered for event successfully!');
      setRegModal(null);
      setForm({ name: '', email: '', phone: '', center: 'Noida' });
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed', 'error');
    }
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="store-banner-gradient rounded-3xl p-8 text-white">
        <h1 className="text-3xl font-extrabold">Events, Workshops &amp; Hackathons</h1>
        <p className="text-sm text-brand-100 mt-1">Hands-on competitions, ATL bootcamps &amp; open-house sessions</p>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {events.map((ev) => (
          <div key={ev._id} className="bg-white rounded-3xl overflow-hidden shadow-card border border-slate-100 card-pro flex flex-col justify-between">
            <div>
              <div className="h-44 relative">
                <img src={ev.image} alt={ev.title} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 text-[#4F35D6] text-[10px] font-extrabold uppercase">{ev.type}</span>
                <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${ev.status === 'upcoming' ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-white'}`}>
                  {ev.status}
                </span>
              </div>
              <div className="p-5 space-y-2">
                <h3 className="font-extrabold text-base text-[#16163B]">{ev.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2">{ev.description}</p>
                <div className="text-xs text-slate-600 space-y-1 pt-2">
                  <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-[#4F35D6]" /> {new Date(ev.date).toLocaleDateString()} • {ev.timeLabel}</div>
                  <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-rose-500" /> {ev.center} Center</div>
                  <div className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-[#4F35D6]" /> {ev.registrations?.length || 0} / {ev.seats} Registered</div>
                </div>
              </div>
            </div>
            <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between">
              <span className="font-extrabold text-sm text-[#4F35D6]">{ev.price === 0 ? 'FREE' : `₹${ev.price}`}</span>
              {ev.status === 'upcoming' ? (
                <button onClick={() => setRegModal(ev)} className="px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
                  Register Now
                </button>
              ) : (
                <span className="text-xs font-bold text-slate-400">Completed</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {regModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={register} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 shadow-2xl">
            <h3 className="font-extrabold text-base text-[#16163B]">Register: {regModal.title}</h3>
            <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
            <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
            <div className="flex gap-2">
              <button className="flex-1 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Confirm Seat</button>
              <button type="button" onClick={() => setRegModal(null)} className="px-4 py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [active, setActive] = useState(null);

  useEffect(() => {
    api.get('/academy/blogs?publishedOnly=true').then((r) => setPosts(r.data));
  }, []);

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-[#16163B]">Blog &amp; STEAM News</h1>
        <p className="text-sm text-slate-500">Insights, tutorials, ATL lab guides &amp; career roadmaps</p>
      </div>
      {active ? (
        <div className="bg-white rounded-3xl p-8 shadow-card border border-slate-100 space-y-5 max-w-4xl">
          <button onClick={() => setActive(null)} className="text-xs font-bold text-[#4F35D6]">← Back to Articles</button>
          <img src={active.image} alt={active.title} className="w-full h-72 object-cover rounded-2xl" />
          <div className="text-xs font-bold text-[#4F35D6]">{active.category} • By {active.author}</div>
          <h2 className="text-2xl font-extrabold text-[#16163B]">{active.title}</h2>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{active.content}</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {posts.map((p) => (
            <div key={p._id} onClick={() => setActive(p)} className="cursor-pointer bg-white rounded-3xl overflow-hidden shadow-card border border-slate-100 card-pro">
              <img src={p.image} alt={p.title} className="w-full h-44 object-cover" />
              <div className="p-5 space-y-2">
                <div className="text-[11px] font-bold text-[#4F35D6]">{p.category}</div>
                <h3 className="font-extrabold text-base text-[#16163B]">{p.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-3">{p.excerpt}</p>
                <div className="text-[11px] text-slate-400 pt-2">By {p.author}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CareersPage() {
  const [jobs, setJobs] = useState([]);
  const [applyJob, setApplyJob] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', experience: '', resumeUrl: '', coverNote: '' });
  const { showToast } = useToast();

  useEffect(() => {
    api.get('/academy/careers').then((r) => setJobs(r.data));
  }, []);

  const submitApp = async (e) => {
    e.preventDefault();
    await api.post(`/academy/careers/${applyJob._id}/apply`, form);
    showToast('Job application submitted!');
    setApplyJob(null);
    setForm({ name: '', email: '', phone: '', experience: '', resumeUrl: '', coverNote: '' });
  };

  return (
    <div className="py-12 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="store-banner-gradient rounded-3xl p-8 text-white">
        <h1 className="text-3xl font-extrabold">Careers at STEMkrit</h1>
        <p className="text-sm text-brand-100 mt-1">Join us as an instructor, robotics trainer, or innovator</p>
      </div>
      <div className="space-y-4">
        {jobs.map((j) => (
          <div key={j._id} className="bg-white rounded-3xl p-6 shadow-card border border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#4F35D6]">
                <Briefcase className="w-4 h-4" /> {j.department} • {j.type} • {j.location}
              </div>
              <h3 className="text-lg font-extrabold text-[#16163B]">{j.title}</h3>
              <p className="text-xs text-slate-600">{j.description}</p>
              <div className="text-xs font-bold text-emerald-600">{j.salaryRange}</div>
            </div>
            <button onClick={() => setApplyJob(j)} className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
              Apply Now
            </button>
          </div>
        ))}
      </div>

      {applyJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={submitApp} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 shadow-2xl">
            <h3 className="font-extrabold text-base text-[#16163B]">Apply: {applyJob.title}</h3>
            <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
            <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
            <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
            <input placeholder="Experience (e.g. 2 years)" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
            <input placeholder="Resume / LinkedIn URL" value={form.resumeUrl} onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
            <div className="flex gap-2">
              <button className="flex-1 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Submit Application</button>
              <button type="button" onClick={() => setApplyJob(null)} className="px-4 py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function GalleryPage() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get('/academy/gallery').then((r) => setItems(r.data));
  }, []);

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-[#16163B]">Campus &amp; Labs Gallery</h1>
        <p className="text-sm text-slate-500">Moments from our ATL Labs, Workshops, and Innovation Showcases</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((g) => (
          <div key={g._id} className="bg-white rounded-3xl overflow-hidden shadow-card border border-slate-100 card-pro">
            <img src={g.url} alt={g.title} className="w-full h-56 object-cover" />
            <div className="p-4">
              <div className="text-[11px] font-bold text-[#4F35D6]">{g.category} • {g.center}</div>
              <div className="font-extrabold text-sm text-[#16163B] mt-0.5">{g.title}</div>
              <p className="text-xs text-slate-500 mt-1">{g.caption}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ShowcasePage() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'Robotics & IoT', description: '', demoUrl: '', githubUrl: '' });
  const { user } = useAuth();
  const { showToast } = useToast();

  const load = () => api.get('/academy/projects?approvedOnly=true').then((r) => setProjects(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['projects']);

  const submitProject = async (e) => {
    e.preventDefault();
    if (!user) return showToast('Please login to submit your project.', 'info');
    await api.post('/academy/projects', form);
    showToast('Project submitted! It will appear here once approved by Admin.');
    setShowForm(false);
    setForm({ title: '', category: 'Robotics & IoT', description: '', demoUrl: '', githubUrl: '' });
  };

  const likeProject = async (id) => {
    await api.post(`/academy/projects/${id}/like`);
    load();
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#16163B]">Student Project Showcase</h1>
          <p className="text-sm text-slate-500">Robotics models, AI prototypes &amp; coding builds by STEMkrit learners</p>
        </div>
        <button onClick={() => setShowForm((s) => !s)} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
          <Plus className="w-4 h-4" /> Submit Your Project
        </button>
      </div>

      {showForm && (
        <form onSubmit={submitProject} className="bg-white rounded-3xl p-6 shadow-card border border-brand-100 grid sm:grid-cols-2 gap-4">
          <input required placeholder="Project Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-4 py-2.5 rounded-xl border text-sm" />
          <input placeholder="Category (Robotics, AI, Web)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-4 py-2.5 rounded-xl border text-sm" />
          <textarea required rows={2} placeholder="Describe your build..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2 px-4 py-2.5 rounded-xl border text-sm" />
          <input placeholder="Demo URL (optional)" value={form.demoUrl} onChange={(e) => setForm({ ...form, demoUrl: e.target.value })} className="px-4 py-2.5 rounded-xl border text-sm" />
          <input placeholder="GitHub URL (optional)" value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} className="px-4 py-2.5 rounded-xl border text-sm" />
          <div className="sm:col-span-2 flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Submit for Approval</button>
          </div>
        </form>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {projects.map((p) => (
          <div key={p._id} className="bg-white rounded-3xl overflow-hidden shadow-card border border-slate-100 card-pro flex flex-col justify-between">
            <div>
              <img src={p.image} alt={p.title} className="w-full h-44 object-cover" />
              <div className="p-5 space-y-2">
                <div className="text-[11px] font-bold text-[#4F35D6]">{p.category} • {p.center}</div>
                <h3 className="font-extrabold text-base text-[#16163B]">{p.title}</h3>
                <p className="text-xs text-slate-600">{p.description}</p>
                <div className="text-[11px] font-semibold text-slate-400">Built by {p.studentName}</div>
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between">
              <button onClick={() => likeProject(p._id)} className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-500">
                <Heart className="w-4 h-4 fill-current" /> {p.likes}
              </button>
              {p.demoUrl && (
                <a href={p.demoUrl} target="_blank" rel="noreferrer" className="text-xs font-bold text-[#4F35D6] inline-flex items-center gap-1">
                  Demo <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MentorsPage() {
  const [mentors, setMentors] = useState([]);
  useEffect(() => {
    api.get('/academy/mentors').then((r) => setMentors(r.data));
  }, []);

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-extrabold text-[#16163B]">Our Expert Mentors</h1>
        <p className="text-sm text-slate-500 mt-1">Learn from engineers, researchers &amp; ATL robotics specialists</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {mentors.map((m) => (
          <div key={m._id} className="bg-white rounded-3xl p-6 shadow-card border border-slate-100 card-pro text-center space-y-3">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#4F35D6] to-[#8966FF] text-white font-extrabold text-2xl flex items-center justify-center mx-auto shadow-lg">
              {m.name.charAt(0)}
            </div>
            <h3 className="font-extrabold text-lg text-[#16163B]">{m.name}</h3>
            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-50 text-[#4F35D6] text-xs font-bold">
              <Award className="w-3.5 h-3.5" /> {m.specialty || 'STEAM Mentor'}
            </div>
            <div className="text-xs text-slate-500">{m.center} Center • {m.email}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
