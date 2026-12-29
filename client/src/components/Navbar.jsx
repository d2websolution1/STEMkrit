import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  ChevronDown,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  User,
  BookOpen,
  Video,
  FileText,
  Package,
  ShieldCheck,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../api/axios';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [results, setResults] = useState(null);
  const [showDrop, setShowDrop] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setShowDrop(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  useEffect(() => {
    if (!searchText.trim()) {
      setResults(null);
      return;
    }
    const timer = setTimeout(() => {
      api
        .get(`/public/search?q=${encodeURIComponent(searchText.trim())}`)
        .then((r) => {
          setResults(r.data);
          setShowDrop(true);
        })
        .catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [searchText]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchText.trim()) {
      navigate(`/courses?search=${encodeURIComponent(searchText.trim())}`);
      setShowDrop(false);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-xs xl:text-sm font-semibold whitespace-nowrap transition-colors ${
      isActive ? 'text-[#4F35D6]' : 'text-[#16163B] hover:text-[#4F35D6]'
    }`;

  const totalHits = results
    ? results.courses.length + results.products.length + results.liveClasses.length + results.testSeries.length
    : 0;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 shrink-0">
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>

          {/* Coursera-style Explore Mega Menu */}
          <div className="relative group hidden lg:block">
            <button className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#4F35D6]/30 bg-brand-50/70 text-[#4F35D6] text-xs font-extrabold hover:bg-[#4F35D6] hover:text-white transition">
              Explore <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <div className="absolute left-0 top-full pt-2 w-72 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
              <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-3 space-y-1">
                <div className="px-3 py-1 text-[10px] font-bold uppercase text-slate-400">Goals &amp; Domains</div>
                {['Web Development', 'Data Science', 'Robotics & IoT', 'AI & Machine Learning', 'Digital Marketing'].map((cat) => (
                  <Link
                    key={cat}
                    to={`/courses?category=${encodeURIComponent(cat)}`}
                    className="block px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-brand-50 hover:text-[#4F35D6]"
                  >
                    {cat}
                  </Link>
                ))}
                <div className="border-t border-slate-100 my-1" />
                <Link to="/admission" className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-[#4F35D6] hover:bg-brand-50">
                  Online Admission Form
                </Link>
                <Link to="/parent-portal" className="block px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-brand-50 hover:text-[#4F35D6]">
                  Parent Portal
                </Link>
                <Link to="/events" className="block px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-brand-50 hover:text-[#4F35D6]">
                  Events &amp; Workshops
                </Link>
                <Link to="/showcase" className="block px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-brand-50 hover:text-[#4F35D6]">
                  Student Project Showcase
                </Link>
                <Link to="/gallery" className="block px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-brand-50 hover:text-[#4F35D6]">
                  Campus Gallery
                </Link>
                <Link to="/mentors" className="block px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-brand-50 hover:text-[#4F35D6]">
                  Our Mentors
                </Link>
                <Link to="/blog" className="block px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-brand-50 hover:text-[#4F35D6]">
                  Blog &amp; News
                </Link>
                <Link to="/careers" className="block px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-brand-50 hover:text-[#4F35D6]">
                  Careers &amp; Hiring
                </Link>
                <Link to="/verify" className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-emerald-600 hover:bg-emerald-50">
                  <ShieldCheck className="w-4 h-4" /> Verify Certificate
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Coursera-style Live Search Input */}
        <div ref={dropRef} className="relative hidden md:block flex-1 max-w-sm">
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onFocus={() => results && setShowDrop(true)}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="What do you want to learn?"
              className="w-full pl-9 pr-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-xs font-medium focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#4F35D6] transition"
            />
          </form>

          {showDrop && results && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 p-3 max-h-96 overflow-y-auto z-50 space-y-3">
              {totalHits === 0 ? (
                <div className="text-xs text-slate-500 text-center py-4">No matches for &ldquo;{searchText}&rdquo;</div>
              ) : (
                <>
                  {results.courses.length > 0 && (
                    <div>
                      <div className="text-[10px] font-bold uppercase text-slate-400 px-2 mb-1 flex items-center gap-1">
                        <BookOpen className="w-3 h-3" /> Courses
                      </div>
                      {results.courses.map((c) => (
                        <Link
                          key={c._id}
                          to={`/courses/${c.slug}`}
                          onClick={() => setShowDrop(false)}
                          className="flex items-center justify-between px-2 py-2 rounded-xl hover:bg-brand-50 text-xs"
                        >
                          <span className="font-bold text-[#16163B] truncate">{c.title}</span>
                          <span className="font-extrabold text-[#4F35D6] ml-2">₹{c.price}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {results.liveClasses.length > 0 && (
                    <div>
                      <div className="text-[10px] font-bold uppercase text-slate-400 px-2 mb-1 flex items-center gap-1">
                        <Video className="w-3 h-3" /> GMeet Live Classes
                      </div>
                      {results.liveClasses.map((lc) => (
                        <Link
                          key={lc._id}
                          to="/live-classes"
                          onClick={() => setShowDrop(false)}
                          className="block px-2 py-1.5 rounded-xl hover:bg-brand-50 text-xs font-bold text-[#16163B]"
                        >
                          {lc.title}
                        </Link>
                      ))}
                    </div>
                  )}
                  {results.testSeries.length > 0 && (
                    <div>
                      <div className="text-[10px] font-bold uppercase text-slate-400 px-2 mb-1 flex items-center gap-1">
                        <FileText className="w-3 h-3" /> Test Series
                      </div>
                      {results.testSeries.map((ts) => (
                        <Link
                          key={ts._id}
                          to="/test-series"
                          onClick={() => setShowDrop(false)}
                          className="block px-2 py-1.5 rounded-xl hover:bg-brand-50 text-xs font-bold text-[#16163B]"
                        >
                          {ts.title}
                        </Link>
                      ))}
                    </div>
                  )}
                  {results.products.length > 0 && (
                    <div>
                      <div className="text-[10px] font-bold uppercase text-slate-400 px-2 mb-1 flex items-center gap-1">
                        <Package className="w-3 h-3" /> Store Kits
                      </div>
                      {results.products.map((p) => (
                        <Link
                          key={p._id}
                          to="/store"
                          onClick={() => setShowDrop(false)}
                          className="flex items-center justify-between px-2 py-1.5 rounded-xl hover:bg-brand-50 text-xs"
                        >
                          <span className="font-semibold text-[#16163B] truncate">{p.name}</span>
                          <span className="font-bold text-[#4F35D6] ml-2">₹{p.price}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-5">
          <NavLink to="/courses" className={navLinkClass}>Courses</NavLink>
          <NavLink to="/live-classes" className={navLinkClass}>Live Classes</NavLink>
          <NavLink to="/test-series" className={navLinkClass}>Test Series</NavLink>
          <NavLink to="/store" className={navLinkClass}>Store</NavLink>
          <NavLink to="/labs" className={navLinkClass}>ATL Labs</NavLink>
          <NavLink to="/contact" className={navLinkClass}>Contact</NavLink>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/cart"
            className="relative p-2 rounded-xl text-slate-600 hover:bg-brand-50 hover:text-[#4F35D6] transition"
            aria-label="Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {totalCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center">
                {totalCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to={
                  ['admin', 'branch_admin', 'hr_manager', 'accountant'].includes(user.role)
                    ? '/admin'
                    : ['teacher', 'instructor'].includes(user.role)
                    ? '/teacher'
                    : user.role === 'staff'
                    ? '/staff'
                    : '/student'
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold hover:bg-[#4128B8] transition shadow-soft"
              >
                <LayoutDashboard className="w-4 h-4" />
                {user.role === 'admin' ? 'Admin' : user.role === 'teacher' ? 'Teacher' : user.role === 'staff' ? 'Staff' : 'Dashboard'}
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold hover:bg-[#4128B8] transition shadow-soft"
            >
              Join for Free
            </Link>
          )}

          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-2">
          {[
            ['/', 'Home'],
            ['/about', 'About Us'],
            ['/courses', 'Courses'],
            ['/live-classes', 'Live Classes'],
            ['/test-series', 'Test Series'],
            ['/store', 'Store'],
            ['/labs', 'ATL Labs'],
            ['/locations', 'Locations'],
            ['/admission', 'Admission'],
            ['/verify', 'Verify Certificate'],
            ['/contact', 'Contact'],
          ].map(([to, label]) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#16163B] hover:bg-brand-50"
            >
              {label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100">
            {user ? (
              <Link
                to={user.role === 'admin' ? '/admin' : '/student'}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#4F35D6] text-white text-sm font-semibold"
              >
                <User className="w-4 h-4" />
                {user.role === 'admin' ? 'Admin Panel' : 'Student Panel'}
              </Link>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="block text-center w-full py-2.5 rounded-xl bg-[#4F35D6] text-white text-sm font-semibold"
              >
                Join for Free / Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
