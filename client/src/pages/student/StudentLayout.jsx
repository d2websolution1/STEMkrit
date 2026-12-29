import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  ShoppingCart,
  Heart,
  Award,
  User,
  HelpCircle,
  Video,
  FileText,
  Wallet,
  ClipboardList,
  Bell as BellIcon,
  LogOut,
  Menu,
  Search,
  Bell,
  ExternalLink,
} from 'lucide-react';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/student/courses', label: 'My Courses', icon: BookOpen },
  { to: '/student/live-classes', label: 'GMeet Classes', icon: Video },
  { to: '/student/attendance', label: 'My Attendance', icon: ClipboardList },
  { to: '/student/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/student/exams', label: 'Test Series & Exams', icon: FileText },
  { to: '/student/notifications', label: 'Notifications', icon: BellIcon },
  { to: '/student/fees', label: 'Admission & Fees', icon: Wallet },
  { to: '/student/orders', label: 'My Orders', icon: ShoppingCart },
  { to: '/student/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/student/certificates', label: 'Certificates', icon: Award },
  { to: '/student/profile', label: 'Profile', icon: User },
  { to: '/student/support', label: 'Support', icon: HelpCircle },
];

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/courses?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F6F7FB]">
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

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-100 px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen((o) => !o)}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>

          <form onSubmit={handleSearch} className="relative flex-1 max-w-md hidden sm:block">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
            />
          </form>

          <div className="flex items-center gap-4 ml-auto">
            <Link to="/student/support" className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100">
              <Bell className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#16163B] text-white font-bold text-sm flex items-center justify-center">
                {user?.name?.charAt(0) || 'S'}
              </div>
              <span className="text-sm font-bold text-[#16163B]">{user?.name || 'Student'}</span>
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
