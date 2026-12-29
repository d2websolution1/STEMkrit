import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, GraduationCap, Briefcase, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/Logo';

function getDashboardRoute(role) {
  if (['admin', 'branch_admin', 'hr_manager', 'accountant'].includes(role)) return '/admin';
  if (['teacher', 'instructor'].includes(role)) return '/teacher';
  if (role === 'staff') return '/staff';
  return '/student';
}

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', center: 'Noida' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register(form);
      navigate(getDashboardRoute(user.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (email, password) => {
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(getDashboardRoute(user.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-12 px-4 hero-gradient">
      <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-xl border border-slate-100 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <Logo />
          <h1 className="text-2xl font-extrabold text-[#16163B] pt-2">
            {mode === 'login' ? 'Welcome Back' : 'Create Student Account'}
          </h1>
          <p className="text-xs text-slate-500">
            Access your courses, video lectures, certificates &amp; orders
          </p>
        </div>

        {/* Toggle */}
        <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl">
          {['login', 'register'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`py-2 rounded-lg text-xs font-bold capitalize transition ${
                mode === m ? 'bg-white text-[#4F35D6] shadow-sm' : 'text-slate-500'
              }`}
            >
              {m === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
                />
                <select
                  value={form.center}
                  onChange={(e) => setForm({ ...form, center: e.target.value })}
                  className="px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
                >
                  <option value="Noida">Noida</option>
                  <option value="Gurugram">Gurugram</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Lucknow">Lucknow</option>
                </select>
              </div>
            </>
          )}
          <input
            required
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
          />
          <button
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white font-bold text-sm shadow-soft transition disabled:opacity-60"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {/* Quick Demo Access (All 4 Authenticated Panels) */}
        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <div className="text-[11px] font-bold uppercase text-slate-400 text-center">
            Instant Demo Portals (5-Panel ERP + LMS)
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => quickLogin('admin@stemkrit.com', 'admin123')}
              className="p-2.5 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-50 text-[#0066FF] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" /> Super Admin
            </button>
            <button
              type="button"
              onClick={() => quickLogin('teacher@stemkrit.com', 'teacher123')}
              className="p-2.5 rounded-xl border border-brand-200 bg-brand-50/70 hover:bg-brand-50 text-[#4F35D6] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Users className="w-4 h-4" /> Teacher Panel
            </button>
            <button
              type="button"
              onClick={() => quickLogin('staff@stemkrit.com', 'staff123')}
              className="p-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Briefcase className="w-4 h-4" /> Staff Panel
            </button>
            <button
              type="button"
              onClick={() => quickLogin('student@stemkrit.com', 'student123')}
              className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#16163B] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <GraduationCap className="w-4 h-4 text-[#4F35D6]" /> Student LMS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
