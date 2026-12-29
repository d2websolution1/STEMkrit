import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  CheckSquare,
  Wallet,
  CalendarOff,
  Video,
  LogOut,
  Menu,
  Bell,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ITEMS = [
  { to: '/teacher', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/teacher/courses', label: 'My Courses', icon: BookOpen },
  { to: '/teacher/attendance', label: 'Mark Attendance', icon: CheckSquare },
  { to: '/teacher/schedule', label: 'My Schedule', icon: Calendar },
  { to: '/teacher/live-classes', label: 'Live Classes', icon: Video },
  { to: '/teacher/salary', label: 'My Salary & Slips', icon: Wallet },
  { to: '/teacher/leaves', label: 'Leave Request', icon: CalendarOff },
];

export default function TeacherLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F5F6FB]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200/70 flex flex-col transition-transform lg:sticky lg:top-0 lg:h-screen ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-slate-100">
          <Link to="/" className="block">
            <img src="/stemkrit-logo.png" alt="STEMkrit" className="h-9 w-auto object-contain" />
            <div className="text-[10px] font-extrabold text-[#4F35D6] uppercase tracking-wider mt-1">
              Teacher Portal
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-[#5B3CE6] to-[#7C5CFC] text-white shadow-soft'
                    : 'text-slate-600 hover:bg-brand-50 hover:text-[#4F35D6]'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-100 space-y-1">
          <Link to="/" className="flex items-center gap-3 px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50">
            <ExternalLink className="w-4 h-4" /> Public Website
          </Link>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-50"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-100 px-6 flex items-center justify-between sticky top-0 z-20">
          <button onClick={() => setOpen((o) => !o)} className="lg:hidden p-2 rounded-xl hover:bg-slate-100">
            <Menu className="w-5 h-5" />
          </button>
          <div className="font-bold text-sm text-[#16163B]">
            Good Morning, {user?.name || 'Teacher'} 😊
          </div>
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-slate-500" />
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#5B3CE6] to-[#8966FF] text-white font-extrabold text-sm flex items-center justify-center">
                {(user?.name || 'T').charAt(0)}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-xs font-bold text-[#16163B]">{user?.name}</div>
                <div className="text-[10px] text-slate-400">{user?.designation || 'Teacher'}</div>
              </div>
            </div>
          </div>
        </header>
        <main className="p-6 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
