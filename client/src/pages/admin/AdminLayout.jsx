import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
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
  HelpCircle,
  ExternalLink,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen, arrow: true },
  { to: '/admin/live-classes', label: 'GMeet Classes', icon: Video, arrow: true },
  { to: '/admin/test-series', label: 'Test Series', icon: FileText, arrow: true },
  { to: '/admin/exam-results', label: 'Exam Results', icon: ClipboardCheck },
  { to: '/admin/admissions', label: 'Admissions & Fees', icon: Wallet, arrow: true },
  { to: '/admin/attendance', label: 'Attendance Heatmap', icon: ClipboardCheck, arrow: true },
  { to: '/admin/payroll', label: 'HR & Payroll', icon: Wallet, arrow: true },
  { to: '/admin/leaves', label: 'Leave Approvals', icon: Calendar },
  { to: '/admin/staff', label: 'Staff & Roles', icon: Users },
  { to: '/admin/erp', label: 'Timetable & Transport', icon: ClipboardList },
  { to: '/admin/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/admin/events', label: 'Events', icon: Calendar },
  { to: '/admin/projects', label: 'Project Showcase', icon: Sparkles },
  { to: '/admin/store', label: 'Store', icon: ShoppingBag, arrow: true },
  { to: '/admin/orders', label: 'Orders & Payments', icon: ShoppingCart },
  { to: '/admin/marketing', label: 'Coupons', icon: Tag },
  { to: '/admin/students', label: 'Students', icon: Users, arrow: true },
  { to: '/admin/instructors', label: 'Instructors', icon: GraduationCap },
  { to: '/admin/labs', label: 'ATL Labs', icon: Cpu },
  { to: '/admin/locations', label: 'Locations', icon: MapPin },
  { to: '/admin/certificates', label: 'Certificates', icon: Award },
  { to: '/admin/enquiries', label: 'Support & Enquiries', icon: MessageSquare },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const currentItem =
    NAV_ITEMS.find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to))) ||
    NAV_ITEMS[0];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="min-h-screen flex bg-[#F4F7FC] text-[#111827]">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px] z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Edaca Pure White Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-white border-r border-[#E8EEF7] flex flex-col transition-all duration-300 lg:sticky lg:top-0 lg:h-screen ${
          collapsed ? 'lg:w-[78px]' : 'lg:w-[252px]'
        } ${mobileOpen ? 'translate-x-0 w-[252px]' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Top Logo + Collapse Toggle */}
        <div className="h-[72px] px-4 flex items-center justify-between border-b border-[#F1F5FB] shrink-0">
          <Link to="/" className="flex items-center gap-2 min-w-0">
            {collapsed ? (
              <img src="/favicon.png" alt="STEMkrit" className="w-9 h-9 object-contain mx-auto" />
            ) : (
              <img src="/stemkrit-logo.png" alt="STEMkrit" className="h-9 w-auto object-contain" />
            )}
          </Link>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:flex w-8 h-8 rounded-lg border border-[#E5ECF6] bg-[#F8FAFE] text-slate-500 hover:text-[#0066FF] hover:border-[#BFDBFE] items-center justify-center transition"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto no-scrollbar">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `group relative flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
                  isActive
                    ? 'text-white'
                    : 'text-[#475569] hover:bg-[#F1F6FF] hover:text-[#0066FF]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="edaca-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#1D82FF] shadow-[0_8px_18px_-6px_rgba(0,102,255,0.55)]"
                    />
                  )}
                  <span className={`relative z-10 flex items-center gap-3 min-w-0 ${collapsed ? 'mx-auto' : ''}`}>
                    <item.icon className="w-[17px] h-[17px] shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!collapsed && item.arrow && (
                    <ChevronRight
                      className={`relative z-10 w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                        isActive ? 'text-white/90' : 'text-slate-400'
                      }`}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-[#F1F5FB] space-y-1 shrink-0">
          <Link
            to="/"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[12.5px] font-semibold text-[#475569] hover:bg-[#F1F6FF] hover:text-[#0066FF] transition ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Public Website</span>}
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[12.5px] font-semibold text-rose-500 hover:bg-rose-50 transition ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Crisp White Top Header (Edaca Style) */}
        <header className="h-[72px] bg-white/90 backdrop-blur-md border-b border-[#E8EEF7] px-5 lg:px-7 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden w-9 h-9 rounded-xl border border-[#E5ECF6] text-slate-600 flex items-center justify-center hover:bg-[#F1F6FF]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="leading-tight truncate">
              <div className="text-[18px] font-extrabold text-[#111827] tracking-tight truncate">
                {currentItem.label}
              </div>
              <div className="text-[12px] text-[#64748B] font-medium">
                {greeting}, {user?.name || 'Admin'}!
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/admin/projects"
              className="hidden sm:flex w-9 h-9 rounded-full border border-[#E5ECF6] bg-white text-slate-600 hover:text-[#0066FF] hover:border-[#BFDBFE] items-center justify-center transition"
              title="Project Showcase"
            >
              <Sparkles className="w-4 h-4" />
            </Link>
            <Link
              to="/admin/settings"
              className="hidden sm:flex w-9 h-9 rounded-full border border-[#E5ECF6] bg-white text-slate-600 hover:text-[#0066FF] hover:border-[#BFDBFE] items-center justify-center transition"
              title="Settings"
            >
              <HelpCircle className="w-4 h-4" />
            </Link>
            <Link
              to="/admin/enquiries"
              className="relative w-9 h-9 rounded-full border border-[#E5ECF6] bg-white text-slate-600 hover:text-[#0066FF] hover:border-[#BFDBFE] flex items-center justify-center transition"
              title="Enquiries & Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#0066FF] ring-2 ring-white" />
            </Link>
            <Link
              to="/admin/settings"
              className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0066FF] to-[#3B82F6] text-white font-extrabold text-sm flex items-center justify-center shadow-md ring-2 ring-[#EBF3FF]"
              title={user?.email || 'Admin'}
            >
              {(user?.name || 'A').charAt(0).toUpperCase()}
            </Link>
          </div>
        </header>

        <main className="p-5 lg:p-7 flex-1">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
