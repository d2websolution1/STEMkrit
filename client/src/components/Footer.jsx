import { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import api from '../api/axios';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await api.post('/enquiries', {
        name: 'Newsletter Subscriber',
        email,
        type: 'newsletter',
        subject: 'Newsletter Subscription',
        message: 'Subscribed via footer form',
      });
      setSubscribed(true);
      setEmail('');
    } catch {
      setSubscribed(true);
    }
  };

  return (
    <footer className="bg-[#141238] text-slate-300 pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-10 border-b border-white/10">
          <div className="lg:col-span-1 space-y-4">
            <Logo light />
            <p className="text-xs leading-relaxed text-slate-400">
              Empowering young minds with future-ready skills in Science, Technology, Engineering, Arts & Mathematics.
            </p>
            <div className="flex items-center gap-3 text-xs font-semibold text-slate-300">
              {['FB', 'IG', 'YT', 'IN'].map((s) => (
                <span
                  key={s}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#5B3CE6] transition flex items-center justify-center cursor-pointer"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/" className="hover:text-white transition">Home</Link></li>
              <li><Link to="/about" className="hover:text-white transition">About Us</Link></li>
              <li><Link to="/courses" className="hover:text-white transition">Courses</Link></li>
              <li><Link to="/live-classes" className="hover:text-white transition">GMeet Live Classes</Link></li>
              <li><Link to="/test-series" className="hover:text-white transition">Test Series &amp; Exams</Link></li>
              <li><Link to="/store" className="hover:text-white transition">Store</Link></li>
              <li><Link to="/admission" className="hover:text-white transition">Online Admission</Link></li>
              <li><Link to="/labs" className="hover:text-white transition">ATL & STEAM Labs</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm mb-4">Our Centers</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/locations" className="hover:text-white transition">Noida (Uttar Pradesh)</Link></li>
              <li><Link to="/locations" className="hover:text-white transition">Gurugram (Haryana)</Link></li>
              <li><Link to="/locations" className="hover:text-white transition">Delhi (Delhi NCR)</Link></li>
              <li><Link to="/locations" className="hover:text-white transition">Lucknow (Uttar Pradesh)</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm mb-4">Support</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/contact" className="hover:text-white transition">FAQ & Help</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Contact Us</Link></li>
              <li><Link to="/verify" className="hover:text-white transition">Verify Certificate</Link></li>
              <li><Link to="/student" className="hover:text-white transition">Student Portal</Link></li>
              <li><Link to="/admin" className="hover:text-white transition">Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm mb-2">Subscribe to Our Newsletter</h4>
            <p className="text-xs text-slate-400 mb-4">Get the latest updates, lab workshops and offers.</p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your Email Address"
                className="w-full px-3 py-2 rounded-lg bg-white text-[#16163B] text-xs focus:outline-none"
              />
              <button className="px-3.5 py-2 rounded-lg bg-[#5B3CE6] hover:bg-[#4F35D6] text-white text-xs font-semibold shrink-0 transition">
                Subscribe
              </button>
            </form>
            {subscribed && (
              <p className="text-emerald-400 text-[11px] mt-2 font-medium">Subscribed! Welcome to STEMkrit.</p>
            )}
          </div>
        </div>

        <div className="pt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} STEMkrit. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
