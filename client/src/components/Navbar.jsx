import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, ChevronDown, Menu, X, LayoutDashboard, LogOut, User } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchText.trim()) {
      navigate(`/courses?search=${encodeURIComponent(searchText.trim())}`);
      setSearchOpen(false);
      setSearchText('');
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? 'text-[#4F35D6]' : 'text-[#16163B] hover:text-[#4F35D6]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>

          <div className="relative group">
            <NavLink to="/courses" className="text-sm font-semibold text-[#16163B] hover:text-[#4F35D6] flex items-center gap-1 py-2">
              Courses <ChevronDown className="w-3.5 h-3.5" />
            </NavLink>
            <div className="absolute left-0 top-full w-60 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
              {['Web Development', 'Data Science', 'Robotics & IoT', 'AI & Machine Learning', 'Digital Marketing'].map((cat) => (
                <Link
                  key={cat}
                  to={`/courses?category=${encodeURIComponent(cat)}`}
                  className="block px-3.5 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-[#4F35D6]"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          <NavLink to="/store" className={navLinkClass}>
            Store
          </NavLink>
          <NavLink to="/live-classes" className={navLinkClass}>
            Live Classes
          </NavLink>
          <NavLink to="/test-series" className={navLinkClass}>
            Test Series
          </NavLink>
          <NavLink to="/labs" className={navLinkClass}>
            ATL Labs
          </NavLink>

          <div className="relative group">
            <NavLink to="/locations" className="text-sm font-semibold text-[#16163B] hover:text-[#4F35D6] flex items-center gap-1 py-2">
              Locations <ChevronDown className="w-3.5 h-3.5" />
            </NavLink>
            <div className="absolute left-0 top-full w-48 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
              {['Noida', 'Gurugram', 'Delhi', 'Lucknow'].map((city) => (
                <Link
                  key={city}
                  to="/locations"
                  className="block px-3.5 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-[#4F35D6]"
                >
                  {city} Center
                </Link>
              ))}
            </div>
          </div>

          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSearchOpen((s) => !s)}
            className="p-2 rounded-xl text-slate-600 hover:bg-brand-50 hover:text-[#4F35D6] transition"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>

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
                to={user.role === 'admin' ? '/admin' : '/student'}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-sm font-semibold hover:bg-[#4128B8] transition shadow-soft"
              >
                <LayoutDashboard className="w-4 h-4" />
                {user.role === 'admin' ? 'Admin Panel' : 'Student Panel'}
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
              className="hidden sm:inline-flex items-center px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-sm font-semibold hover:bg-[#4128B8] transition shadow-soft"
            >
              Login / Sign Up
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

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-3">
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search courses, robotics kits, Python, React..."
              className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
              autoFocus
            />
            <button className="px-5 py-2 rounded-xl bg-[#4F35D6] text-white text-sm font-semibold">
              Search
            </button>
          </form>
        </div>
      )}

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
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
