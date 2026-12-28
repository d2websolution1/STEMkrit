import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  ShoppingBag,
  ShoppingCart,
  Users,
  GraduationCap,
  Cpu,
  MapPin,
  Award,
  MessageSquare,
  Video,
  FileText,
  ClipboardCheck,
  Wallet,
  Calendar,
  Tag,
  ClipboardList,
  Sparkles,
  Settings,
  LogOut,
  Menu,
  Bell,
  ExternalLink,
} from 'lucide-react';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/live-classes', label: 'GMeet Classes', icon: Video },
  { to: '/admin/test-series', label: 'Test Series & Papers', icon: FileText },
  { to: '/admin/exam-results', label: 'Exam Results', icon: ClipboardCheck },
  { to: '/admin/store', label: 'Store', icon: ShoppingBag },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/admissions', label: 'Admissions & Fees', icon: Wallet },
  { to: '/admin/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/admin/events', label: 'Events & Workshops', icon: Calendar },
  { to: '/admin/projects', label: 'Project Approvals', icon: Sparkles },
  { to: '/admin/marketing', label: 'Coupons & Marketing', icon: Tag },
  { to: '/admin/settings', label: 'Settings & Logs', icon: Settings },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/instructors', label: 'Instructors', icon: GraduationCap },
  { to: '/admin/labs', label: 'ATL Labs', icon: Cpu },
  { to: '/admin/locations', label: 'Locations', icon: MapPin },
  { to: '/admin/certificates', label: 'Certificates', icon: Award },
  { to: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F6F7FB]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#16163B] text-slate-300 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 border-b border-white/10">
          <Link to="/">
            <Logo light size="sm" />
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#5B3CE6] text-white shadow-lg'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="w-4 h-4" /> Public Website
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-300 hover:bg-rose-500/15"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-100 px-6 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen((o) => !o)}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden lg:block text-xs font-semibold text-slate-400">
            STEMkrit Management Console
          </div>
          <div className="flex items-center gap-4">
            <Link to="/admin/enquiries" className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
            </Link>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#16163B] text-white font-bold text-sm flex items-center justify-center">
                A
              </div>
              <span className="text-sm font-bold text-[#16163B]">{user?.name || 'Admin'}</span>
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
