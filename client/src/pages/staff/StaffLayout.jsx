import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Clock,
  CheckSquare,
  CalendarOff,
  Wallet,
  BookOpen,
  Calendar,
  LogOut,
  Menu,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ITEMS = [
  { to: '/staff', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/staff/attendance', label: 'My Attendance', icon: Clock },
  { to: '/staff/tasks', label: 'Assigned Tasks', icon: CheckSquare },
  { to: '/staff/leaves', label: 'Leave Requests', icon: CalendarOff },
  { to: '/staff/schedule', label: 'Duty Schedule', icon: Calendar },
  { to: '/staff/library', label: 'Library Desk', icon: BookOpen },
  { to: '/staff/salary', label: 'Salary & Slips', icon: Wallet },
];

export default function StaffLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F4F7FC]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200/80 flex flex-col transition-transform lg:sticky lg:top-0 lg:h-screen ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-slate-100">
          <Link to="/" className="block">
            <img src="/stemkrit-logo.png" alt="STEMkrit" className="h-9 w-auto object-contain" />
            <div className="text-[10px] font-extrabold text-[#0066FF] uppercase tracking-wider mt-1">
              Staff &amp; HR Portal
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
                    ? 'bg-gradient-to-r from-[#0066FF] to-[#2B8CFF] text-white shadow-md'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-[#0066FF]'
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
          <div className="font-bold text-sm text-[#111827]">
            Welcome back to Staff Hub, {user?.name || 'Staff'} 👋
          </div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0066FF] to-[#3B82F6] text-white font-extrabold text-sm flex items-center justify-center">
              {(user?.name || 'S').charAt(0)}
            </div>
            <div className="hidden sm:block leading-tight">
              <div className="text-xs font-bold">{user?.name}</div>
              <div className="text-[10px] text-slate-400">{user?.designation || 'Academy Staff'}</div>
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
