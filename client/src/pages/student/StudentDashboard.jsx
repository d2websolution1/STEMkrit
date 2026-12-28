import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Flame,
  Trophy,
  Award,
  Video,
  Zap,
  Calendar,
} from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [liveClasses, setLiveClasses] = useState([]);
  const [leaders, setLeaders] = useState([]);

  const load = () => {
    api.get('/student/dashboard').then((r) => setData(r.data));
    api.get('/live-classes').then((r) => setLiveClasses(r.data.slice(0, 3)));
    api.get('/lms/leaderboard').then((r) => setLeaders(r.data.slice(0, 4)));
  };

  useEffect(() => {
    load();
  }, []);

  useRealtime(load);

  if (!data) {
    return <div className="p-10 text-slate-500">Loading your dashboard...</div>;
  }

  const { user, enrolledCourses, overallProgress, certificatesCount } = data;
  const lessonsDone = enrolledCourses.reduce((s, e) => s + (e.completedLessons?.length || 0), 0);
  const streak = user?.streakDays || 3;

  return (
    <div className="space-y-6">
      {/* Greeting Header (Ref 8 LearnPro Style) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#16163B]">
            Welcome back, {user?.name?.split(' ')[0] || 'Student'}! 👋
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Let&apos;s continue your learning journey today. Parent Access Code: <code className="font-bold text-[#4F35D6]">{user?.parentAccessCode || 'PAR-2026'}</code>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 text-amber-600 text-xs font-extrabold border border-amber-100">
            <Flame className="w-4 h-4 fill-current" /> {streak}-Day Streak
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-50 text-[#4F35D6] text-xs font-extrabold border border-brand-100">
            <Zap className="w-4 h-4 fill-current" /> {user?.xp || 120} XP
          </span>
        </div>
      </div>

      {/* 4 Clean KPI Cards (Ref 8 LearnPro Style) */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { val: enrolledCourses.length, label: 'Enrolled Courses', sub: 'Active learning', icon: BookOpen, color: 'bg-blue-50 text-blue-600' },
          { val: lessonsDone, label: 'Lessons Completed', sub: 'Across all courses', icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
          { val: user?.xp || 120, label: 'XP Points Earned', sub: 'Rank up daily', icon: Zap, color: 'bg-brand-50 text-[#4F35D6]' },
          { val: certificatesCount, label: 'Certificates Earned', sub: 'QR verifiable', icon: Trophy, color: 'bg-amber-50 text-amber-500' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 card-pro space-y-2">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${kpi.color}`}>
              <kpi.icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-extrabold text-[#16163B]">{kpi.val}</div>
            <div className="text-xs font-bold text-slate-600">{kpi.label}</div>
            <div className="text-[11px] text-slate-400">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Main 2-Column LearnPro Layout */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Overall Progress Strip */}
          <div className="bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-extrabold text-base text-[#16163B]">My Learning Progress</h2>
                <p className="text-xs text-slate-500">You&apos;re doing great! Keep it up.</p>
              </div>
              <span className="text-xl font-extrabold text-[#4F35D6]">{overallProgress}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-brand-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4F35D6] to-[#8966FF] transition-all duration-700"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>

          {/* My Enrolled Courses Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-base text-[#16163B]">My Courses</h2>
              <Link to="/student/courses" className="text-xs font-bold text-[#4F35D6] hover:underline">
                View All Courses →
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {enrolledCourses.slice(0, 4).map((item) => (
                <Link
                  key={item.course._id}
                  to={`/student/learn/${item.course._id}`}
                  className="bg-white rounded-3xl overflow-hidden shadow-card border border-slate-100 card-pro group"
                >
                  <div className="relative h-32">
                    <img src={item.course.thumbnail} alt={item.course.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                    <span className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white ${item.progress === 100 ? 'bg-emerald-500' : 'bg-[#4F35D6]'}`}>
                      {item.progress === 100 ? 'Completed' : 'Continue'}
                    </span>
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="font-extrabold text-sm text-[#16163B] line-clamp-1">{item.course.title}</h3>
                    <div className="flex justify-between text-[11px] font-bold text-slate-500">
                      <span>{item.progress}% Complete</span>
                      <span className="text-[#4F35D6]">Resume →</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-[#4F35D6]" style={{ width: `${item.progress}%` }} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Leaderboard */}
          <div className="bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-3">
            <h2 className="font-extrabold text-base text-[#16163B] flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" /> Academy XP Leaderboard
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {leaders.map((l, idx) => (
                <div key={l._id} className="p-3 rounded-2xl bg-slate-50 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-[#4F35D6] text-white font-extrabold flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="font-bold text-[#16163B]">{l.name}</div>
                      <div className="text-[10px] text-slate-400">{l.center} • 🔥 {l.streakDays}d</div>
                    </div>
                  </div>
                  <span className="font-extrabold text-[#4F35D6]">{l.xp} XP</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT RAIL (Upcoming Live Classes + Study Streak + Badges) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Upcoming Live Classes */}
          <div className="bg-white rounded-3xl p-5 shadow-card border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-sm text-[#16163B]">Upcoming Live Classes</h2>
              <Link to="/student/live-classes" className="text-[11px] font-bold text-[#4F35D6]">View All</Link>
            </div>
            <div className="space-y-3">
              {liveClasses.map((lc) => (
                <div key={lc._id} className="p-3 rounded-2xl bg-slate-50 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#16163B] truncate">{lc.title}</div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3 text-[#4F35D6]" />
                      {new Date(lc.scheduledAt).toLocaleDateString()} • {lc.instructorName}
                    </div>
                  </div>
                  <Link
                    to={`/student/classroom/${lc._id}`}
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-[#4F35D6] text-white text-[10px] font-bold inline-flex items-center gap-1"
                  >
                    <Video className="w-3 h-3" /> Join
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* 7-Day Study Streak (Ref 8 LearnPro Style) */}
          <div className="bg-white rounded-3xl p-5 shadow-card border border-slate-100 space-y-3">
            <h2 className="font-extrabold text-sm text-[#16163B]">Study Streak</h2>
            <p className="text-xs text-slate-500">
              <strong className="text-[#4F35D6]">{streak} Days</strong> in a row! Keep learning daily.
            </p>
            <div className="grid grid-cols-7 gap-1.5 text-center pt-1">
              {DAYS.map((day, idx) => {
                const active = idx < Math.min(7, streak);
                return (
                  <div key={day} className="space-y-1">
                    <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center text-xs font-bold ${active ? 'bg-[#4F35D6] text-white' : 'bg-slate-100 text-slate-400'}`}>
                      {active ? '✓' : '○'}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500">{day}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Badges / Achievements */}
          <div className="bg-white rounded-3xl p-5 shadow-card border border-slate-100 space-y-3">
            <h2 className="font-extrabold text-sm text-[#16163B]">Earned Badges</h2>
            <div className="flex flex-wrap gap-2">
              {(user?.badges?.length ? user.badges : ['Welcome Explorer', 'First Lesson', 'Streak Starter']).map((b) => (
                <span key={b} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand-50 text-[#4F35D6] text-[11px] font-bold">
                  <Award className="w-3.5 h-3.5" /> {b}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
