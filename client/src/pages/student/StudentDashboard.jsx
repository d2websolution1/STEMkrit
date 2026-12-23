import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Trophy,
  ShoppingCart,
  Award,
  Heart,
  HelpCircle,
} from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function StudentDashboard() {
  const [data, setData] = useState(null);

  const load = () => {
    api.get('/student/dashboard').then((r) => setData(r.data));
  };

  useEffect(() => {
    load();
  }, []);

  useRealtime(load);

  if (!data) {
    return <div className="p-10 text-slate-500">Loading your dashboard...</div>;
  }

  const { user, enrolledCourses, overallProgress } = data;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (overallProgress / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Purple Gradient Welcome Banner */}
      <div className="student-banner-gradient rounded-3xl p-7 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Welcome Back, {user?.name?.split(' ')[0] || 'Student'}! 👋
          </h1>
          <p className="text-sm text-brand-100">
            Keep Learning, Keep Growing with STEMkrit
          </p>
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold transition"
          >
            Explore Courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <img
          src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=500&q=80"
          alt="Student learning"
          className="w-48 h-32 object-cover rounded-2xl border-2 border-white/20 shadow-lg hidden sm:block"
        />
      </div>

      {/* Enrolled Courses + Circular Progress */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-[#16163B]">My Enrolled Courses</h2>
            <Link to="/student/courses" className="text-xs font-bold text-[#4F35D6] hover:underline">
              View All →
            </Link>
          </div>

          {enrolledCourses.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              You haven&apos;t enrolled in any courses yet.{' '}
              <Link to="/courses" className="text-[#4F35D6] font-bold underline">
                Browse Courses
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {enrolledCourses.slice(0, 2).map((item) => (
                <div key={item.course._id} className="rounded-2xl border border-slate-100 overflow-hidden bg-slate-50/40">
                  <img
                    src={item.course.thumbnail}
                    alt={item.course.title}
                    className="w-full h-32 object-cover"
                  />
                  <div className="p-4 space-y-3">
                    <h3 className="font-bold text-sm text-[#16163B] line-clamp-1">{item.course.title}</h3>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-500">
                        <span>Progress:</span>
                        <span className="text-[#4F35D6] font-bold">{item.progress}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#5B3CE6]"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    </div>
                    <Link
                      to={`/student/learn/${item.course._id}`}
                      className="block text-center w-full py-2.5 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white text-xs font-bold transition"
                    >
                      Continue Learning →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Circular Progress Ring */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-6 shadow-card border border-slate-100 flex flex-col items-center justify-center text-center space-y-4">
          <h2 className="font-extrabold text-base text-[#16163B] self-start">Your Progress</h2>
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128">
              <circle cx="64" cy="64" r={radius} stroke="#EDE9FE" strokeWidth="12" fill="none" />
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke="#F59E0B"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute text-2xl font-extrabold text-[#16163B]">{overallProgress}%</div>
          </div>
          <div className="flex items-center gap-2 font-bold text-sm text-[#16163B]">
            <Trophy className="w-5 h-5 text-amber-500" />
            Overall Progress
          </div>
          <p className="text-xs text-slate-500">Keep it up!</p>
        </div>
      </div>

      {/* 4 Bottom Quick Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { to: '/student/orders', title: 'My Orders', sub: 'View Your Orders', icon: ShoppingCart, color: 'bg-brand-50 text-[#4F35D6]' },
          { to: '/student/certificates', title: 'My Certificates', sub: 'Download Now', icon: Award, color: 'bg-indigo-50 text-indigo-600' },
          { to: '/student/wishlist', title: 'Wishlist', sub: 'Your Saved Courses', icon: Heart, color: 'bg-violet-50 text-violet-600' },
          { to: '/student/support', title: 'Need Help?', sub: 'Contact Support', icon: HelpCircle, color: 'bg-purple-50 text-purple-600' },
        ].map((card) => (
          <Link
            key={card.title}
            to={card.to}
            className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 hover:border-[#4F35D6] transition flex items-center gap-4"
          >
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.color}`}>
              <card.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-[#16163B]">{card.title}</div>
              <div className="text-xs text-slate-500">{card.sub}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
