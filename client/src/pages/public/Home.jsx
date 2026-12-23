import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Play,
  BookOpen,
  Users,
  MapPin,
  Star,
  Cpu,
  FlaskConical,
  Atom,
  Code2,
  Database,
  Bot,
  BrainCircuit,
  Megaphone,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function Home() {
  const [labs, setLabs] = useState([]);
  const [locations, setLocations] = useState([]);
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({
    coursesCount: 0,
    totalEnrollments: 0,
    locationsCount: 0,
    avgRating: 0,
    productsCount: 0,
  });

  const loadAll = () => {
    api.get('/labs').then((r) => setLabs(r.data)).catch(() => {});
    api.get('/locations').then((r) => setLocations(r.data)).catch(() => {});
    api.get('/courses?featured=true').then((r) => setCourses(r.data)).catch(() => {});
    api.get('/public/stats').then((r) => setStats(r.data)).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  useRealtime(loadAll, ['labs', 'locations', 'courses', 'products', 'users', 'orders']);

  const categories = [
    { name: 'Web Development', sub: '(React, Next.js)', icon: Code2, color: 'bg-blue-50 text-blue-600' },
    { name: 'Data Science', sub: '(Python)', icon: Database, color: 'bg-emerald-50 text-emerald-600' },
    { name: 'Robotics & IoT', sub: '(Arduino, ESP32)', icon: Bot, color: 'bg-violet-50 text-violet-600' },
    { name: 'AI & Machine Learning', sub: '(GenAI, ML)', icon: BrainCircuit, color: 'bg-orange-50 text-orange-600' },
    { name: 'Digital Marketing', sub: '(SEO, Ads)', icon: Megaphone, color: 'bg-amber-50 text-amber-600' },
  ];

  return (
    <div>
      {/* HERO SECTION */}
      <section className="hero-gradient pt-10 pb-14 lg:pt-14 lg:pb-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-brand-100 shadow-sm text-xs font-bold text-[#4F35D6]">
                <Sparkles className="w-3.5 h-3.5" />
                Learn • Practice • Innovate
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.1] text-[#16163B]">
                STEMkrit <br />
                <span className="text-[#4F35D6]">STEAM Education Academy</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
                Build Skills for a Smarter Tomorrow with AI, Robotics, Coding &amp; More! Hands-on learning across our ATL, ICT &amp; STEAM Labs.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white font-bold text-sm shadow-soft transition"
                >
                  Explore Courses <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/labs"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-[#16163B] border border-slate-200 font-bold text-sm shadow-sm transition"
                >
                  <span className="w-6 h-6 rounded-full bg-brand-50 text-[#4F35D6] flex items-center justify-center">
                    <Play className="w-3 h-3 fill-current" />
                  </span>
                  Our Labs
                </Link>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#EDE9FE] to-[#DDD6FE] p-3 shadow-xl border border-white">
                <img
                  src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80"
                  alt="Student building robotics project at STEMkrit"
                  className="w-full h-[320px] sm:h-[380px] object-cover rounded-2xl"
                />
                {/* Floating tech icons */}
                <div className="absolute top-6 left-6 w-12 h-12 rounded-2xl bg-white/95 shadow-lg flex items-center justify-center text-[#4F35D6]">
                  <Atom className="w-6 h-6" />
                </div>
                <div className="absolute top-10 right-8 w-12 h-12 rounded-2xl bg-white/95 shadow-lg flex items-center justify-center text-[#5B3CE6]">
                  <Cpu className="w-6 h-6" />
                </div>
                <div className="absolute bottom-8 left-8 w-11 h-11 rounded-2xl bg-white/95 shadow-lg flex items-center justify-center text-violet-600">
                  <FlaskConical className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          {/* 4 STATS BAR (100% Live from MongoDB) */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: BookOpen, value: `${stats.coursesCount}`, label: 'Active Courses', color: 'bg-brand-50 text-[#4F35D6]' },
              { icon: Users, value: `${stats.totalEnrollments.toLocaleString('en-IN')}+`, label: 'Course Enrollments', color: 'bg-indigo-50 text-indigo-600' },
              { icon: MapPin, value: `${stats.locationsCount}`, label: 'Learning Centers', color: 'bg-violet-50 text-violet-600' },
              { icon: Star, value: `${stats.avgRating}/5`, label: 'Student Rating', color: 'bg-amber-50 text-amber-500' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 flex items-center gap-4"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-[#16163B]">{stat.value}</div>
                  <div className="text-xs font-semibold text-slate-500">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT STEMkrit */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-3xl font-extrabold text-[#16163B]">About STEMkrit</h2>
            <p className="text-slate-600 leading-relaxed">
              STEMkrit is a modern STEAM education academy focused on Science, Technology, Engineering, Arts and Mathematics. We provide hands-on learning through advanced ATL Labs, ICT &amp; STEAM Labs to prepare students for the future.
            </p>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white text-sm font-bold transition shadow-soft"
            >
              Learn More <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-xl border border-slate-100">
              <img
                src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1000&q=80"
                alt="STEMkrit STEAM Education Academy Campus"
                className="w-full h-64 sm:h-72 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141238]/80 via-transparent to-transparent flex items-end p-6">
                <div className="bg-white/95 backdrop-blur px-4 py-2.5 rounded-xl shadow-lg">
                  <div className="font-extrabold text-[#16163B] text-sm">STEMkrit</div>
                  <div className="text-[11px] font-semibold text-[#4F35D6]">STEAM Education Academy</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OUR ATL LABS & ICT LABS */}
      <section className="py-16 bg-[#F6F7FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl font-extrabold text-[#16163B]">Our ATL Labs &amp; ICT Labs</h2>
            <p className="text-sm font-medium text-slate-500 mt-2">Experience. Experiment. Excel.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {labs.map((lab) => (
              <Link
                to="/labs"
                key={lab._id}
                className="group bg-white rounded-2xl overflow-hidden shadow-card border border-slate-100 hover:-translate-y-1 transition"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={lab.image}
                    alt={lab.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="p-5 text-center">
                  <h3 className="text-lg font-extrabold text-[#16163B]">{lab.name}</h3>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">({lab.subtitle})</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* OUR LOCATIONS */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-3xl font-extrabold text-[#16163B]">Our Locations</h2>
              <p className="text-sm text-slate-500 mt-1">4 Centers Across the Region</p>
            </div>
            <Link
              to="/locations"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#16163B] hover:border-[#4F35D6] hover:text-[#4F35D6] transition"
            >
              View All Locations <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {locations.map((loc) => (
              <Link
                to="/locations"
                key={loc._id}
                className="bg-white rounded-2xl overflow-hidden shadow-card border border-slate-100 hover:border-brand-200 transition group"
              >
                <div className="h-36 overflow-hidden">
                  <img
                    src={loc.image}
                    alt={loc.city}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="p-4 text-center">
                  <div className="inline-flex items-center gap-1.5 font-extrabold text-[#16163B]">
                    <MapPin className="w-4 h-4 text-rose-500" />
                    {loc.city}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">({loc.state})</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* OUR COURSES */}
      <section className="py-16 bg-[#F6F7FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-3xl font-extrabold text-[#16163B]">Our Courses</h2>
              <p className="text-sm text-slate-500 mt-1">Learn from Expert Mentors</p>
            </div>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#16163B] hover:border-[#4F35D6] hover:text-[#4F35D6] transition"
            >
              View All Courses <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* 5 Category Pills matching screenshot */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-10">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/courses?category=${encodeURIComponent(cat.name)}`}
                className="bg-white rounded-2xl p-4 shadow-card border border-slate-100 hover:border-[#4F35D6] transition flex items-center gap-3"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${cat.color}`}>
                  <cat.icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#16163B] truncate">{cat.name}</div>
                  <div className="text-[11px] text-slate-500 truncate">{cat.sub}</div>
                </div>
              </Link>
            ))}
          </div>

          {/* Featured Courses Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.slice(0, 4).map((course) => (
              <Link
                key={course._id}
                to={`/courses/${course.slug}`}
                className="bg-white rounded-2xl overflow-hidden shadow-card border border-slate-100 hover:-translate-y-1 transition flex flex-col"
              >
                <div className="relative h-40">
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 text-[11px] font-bold text-[#4F35D6]">
                    {course.category}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-bold text-sm text-[#16163B] line-clamp-2">{course.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{course.instructorName}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {course.rating}
                    </div>
                    <div className="text-sm font-extrabold text-[#4F35D6]">₹{course.price}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* OUR STORE BANNER */}
      <section className="py-10 bg-[#F6F7FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="store-banner-gradient rounded-3xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center shrink-0">
                <ShoppingBag className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold">Our Store</h2>
                <p className="text-sm text-brand-100 mt-1">
                  Educational Tools, Robotics Kits &amp; {stats.productsCount} Learning Resources
                </p>
              </div>
            </div>
            <Link
              to="/store"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#4F35D6] font-extrabold text-sm hover:bg-brand-50 transition shadow-lg shrink-0"
            >
              Visit Store <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
