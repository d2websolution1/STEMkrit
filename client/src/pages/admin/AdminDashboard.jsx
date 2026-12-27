import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  ShoppingCart,
  IndianRupee,
  Plus,
  Eye,
  TrendingUp,
} from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  const loadAnalytics = () => {
    api.get('/admin/analytics').then((r) => setData(r.data));
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  useRealtime(loadAnalytics);

  if (!data) {
    return <div className="p-10 text-slate-500">Loading analytics...</div>;
  }

  const { kpis, salesOverview, recentOrders, topCourses } = data;

  const maxSale = Math.max(...salesOverview.map((d) => d.thisMonth), 150000);
  const points = salesOverview
    .map((d, i) => {
      const x = 40 + i * 150;
      const y = 160 - (d.thisMonth / maxSale) * 120;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#16163B]">Welcome Back, Admin! 👋</h1>
          <p className="text-xs text-slate-500 mt-1">
            Live real-time metrics synced directly from MongoDB Atlas.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-emerald-600">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Live DB Sync
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            label: 'Total Students',
            val: kpis.totalStudents.toLocaleString('en-IN'),
            growth: '↑ +12%',
            icon: Users,
            color: 'bg-brand-50 text-[#4F35D6]',
          },
          {
            label: 'Total Courses',
            val: kpis.totalCourses,
            growth: '↑ +5%',
            icon: BookOpen,
            color: 'bg-indigo-50 text-indigo-600',
          },
          {
            label: 'Total Orders',
            val: kpis.totalOrders.toLocaleString('en-IN'),
            growth: '↑ +18%',
            icon: ShoppingCart,
            color: 'bg-blue-50 text-blue-600',
          },
          {
            label: 'Total Revenue',
            val: `₹${kpis.totalRevenue.toLocaleString('en-IN')}`,
            growth: '↑ +20%',
            icon: IndianRupee,
            color: 'bg-emerald-50 text-emerald-600',
          },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 card-pro flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${kpi.color}`}>
              <kpi.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">{kpi.label}</div>
              <div className="text-2xl font-extrabold text-[#16163B]">{kpi.val}</div>
              <div className="text-[11px] font-bold text-emerald-600">{kpi.growth}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Sales Overview + Recent Orders */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 shadow-card border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-extrabold text-base text-[#16163B]">Sales Overview</h2>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-[#4F35D6]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4F35D6]" /> This Month
              </span>
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" /> Last Month
              </span>
            </div>
          </div>
          <svg viewBox="0 0 540 190" className="w-full h-48">
            <defs>
              <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5B3CE6" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#5B3CE6" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[40, 80, 120, 160].map((y) => (
              <line key={y} x1="30" y1={y} x2="510" y2={y} stroke="#F1F5F9" strokeWidth="1" />
            ))}
            <polyline fill="none" stroke="#5B3CE6" strokeWidth="3.5" strokeLinecap="round" points={points} />
            {salesOverview.map((d, i) => {
              const x = 40 + i * 150;
              const y = 160 - (d.thisMonth / maxSale) * 120;
              return (
                <g key={d.label}>
                  <circle cx={x} cy={y} r="5.5" fill="#5B3CE6" stroke="#fff" strokeWidth="2" />
                  <text x={x} y="182" textAnchor="middle" className="fill-slate-400 text-[11px] font-semibold">
                    {d.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-[#16163B]">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-[#4F35D6] hover:underline">
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            {recentOrders.slice(0, 4).map((order) => (
              <div key={order._id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-brand-50 text-[#4F35D6] font-bold text-xs flex items-center justify-center shrink-0">
                    {order.customerName?.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#16163B] truncate">{order.customerName}</div>
                    <div className="text-xs text-slate-500 truncate">{order.items?.[0]?.title}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-extrabold text-[#16163B]">₹{order.totalAmount}</div>
                  <div className="text-[10px] text-emerald-600 font-semibold capitalize">{order.orderStatus}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Courses + Quick Actions */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-[#16163B]">Top Courses</h2>
            <Link to="/admin/courses" className="text-xs font-bold text-[#4F35D6] hover:underline">
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            {topCourses.slice(0, 3).map((course) => (
              <div key={course._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70">
                <div className="flex items-center gap-3">
                  <img src={course.thumbnail} alt={course.title} className="w-11 h-11 rounded-xl object-cover" />
                  <div>
                    <div className="text-sm font-bold text-[#16163B]">{course.title}</div>
                    <div className="text-xs text-slate-500">{course.enrollmentsCount?.toLocaleString('en-IN')} Enrollments</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-bold">
                  <TrendingUp className="w-3.5 h-3.5" /> +15%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
          <h2 className="font-extrabold text-base text-[#16163B]">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/admin/courses"
              className="p-4 rounded-2xl bg-brand-50 hover:bg-brand-100 text-[#4F35D6] font-bold text-xs flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" /> Add Course
            </Link>
            <Link
              to="/admin/store"
              className="p-4 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-bold text-xs flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" /> Add Product
            </Link>
            <Link
              to="/admin/orders"
              className="p-4 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-xs flex items-center gap-2 transition"
            >
              <Eye className="w-4 h-4" /> View Orders
            </Link>
            <Link
              to="/admin/students"
              className="p-4 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-600 font-bold text-xs flex items-center gap-2 transition"
            >
              <Users className="w-4 h-4" /> View Students
            </Link>
            <Link
              to="/admin/live-classes"
              className="p-4 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" /> GMeet Class
            </Link>
            <Link
              to="/admin/test-series"
              className="p-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-600 font-bold text-xs flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" /> Test Paper
            </Link>
            <Link
              to="/admin/admissions"
              className="p-4 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-600 font-bold text-xs flex items-center gap-2 transition col-span-2 justify-center"
            >
              <Plus className="w-4 h-4" /> Manage Admissions &amp; Fees
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
