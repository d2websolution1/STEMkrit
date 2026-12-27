import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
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
  ChevronLeft,
  ChevronRight,
  Award,
  Video,
  FileText,
  Quote,
  Building2,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

const HERO_SLIDES = [
  {
    badge: 'Learn • Practice • Innovate',
    titleTop: 'STEMkrit',
    titleAccent: 'STEAM Education Academy',
    desc: 'Master job-ready skills in AI, Robotics, Coding, Data Science & more with Coursera-style structured courses, ATL Labs & verified certificates.',
    primaryText: 'Explore Courses',
    primaryTo: '/courses',
    secondaryText: 'Our Labs',
    secondaryTo: '/labs',
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1100&q=80',
    gradient: 'hero-gradient',
  },
  {
    badge: 'Live Google Meet Classes',
    titleTop: 'Learn Live From',
    titleAccent: 'Top Industry Mentors',
    desc: 'Join interactive Google Meet workshops, live coding sessions, hardware demos, and instant Q&A doubt resolution across all 4 centers.',
    primaryText: 'Join Live Classes',
    primaryTo: '/live-classes',
    secondaryText: 'View Schedule',
    secondaryTo: '/live-classes',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1100&q=80',
    gradient: 'hero-gradient-blue',
  },
  {
    badge: 'Test Series • Exams • Store',
    titleTop: 'Practice, Test &',
    titleAccent: 'Earn Verified Certificates',
    desc: 'Attempt timed question papers with instant scorecards, detailed answer keys, and build real hardware using 50+ STEAM kits from our store.',
    primaryText: 'Start Test Series',
    primaryTo: '/test-series',
    secondaryText: 'Visit Store',
    secondaryTo: '/store',
    image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1100&q=80',
    gradient: 'hero-gradient-emerald',
  },
];

const PARTNERS = [
  'NITI Aayog ATL',
  'Google for Education',
  'Arduino Education',
  'Microsoft Learn',
  'GitHub Education',
  'IEEE Student Chapter',
  'Raspberry Pi Foundation',
  'Python Institute',
];

const CAREER_PATHS = [
  {
    title: 'Full-Stack Web Developer',
    role: 'React • Node.js • MongoDB',
    desc: 'Master frontend, REST APIs, real-time Socket.IO apps, and cloud deployment.',
    courses: '3 Courses • 2 Projects',
    color: 'from-[#4F35D6] to-[#7C3AED]',
    icon: Code2,
    to: '/courses?category=Web%20Development',
  },
  {
    title: 'Robotics & ATL Engineer',
    role: 'Arduino • ESP32 • IoT • 3D Printing',
    desc: 'Build autonomous rovers, drones, and smart sensors in our physical ATL Labs.',
    courses: '3 Courses • Lab Kits',
    color: 'from-[#0EA5E9] to-[#4F35D6]',
    icon: Bot,
    to: '/courses?category=Robotics%20%26%20IoT',
  },
  {
    title: 'AI & Data Science Specialist',
    role: 'Python • Machine Learning • GenAI',
    desc: 'Analyze real datasets, train neural networks, and deploy intelligent solutions.',
    courses: '3 Courses • Verified Cert',
    color: 'from-[#10B981] to-[#0D9488]',
    icon: BrainCircuit,
    to: '/courses?category=AI%20%26%20Machine%20Learning',
  },
];

const CATEGORIES = [
  { name: 'All', sub: 'Trending Now', icon: Sparkles, color: 'bg-brand-50 text-[#4F35D6]' },
  { name: 'Web Development', sub: '(React, Next.js)', icon: Code2, color: 'bg-blue-50 text-blue-600' },
  { name: 'Data Science', sub: '(Python)', icon: Database, color: 'bg-emerald-50 text-emerald-600' },
  { name: 'Robotics & IoT', sub: '(Arduino, ESP32)', icon: Bot, color: 'bg-violet-50 text-violet-600' },
  { name: 'AI & Machine Learning', sub: '(GenAI, ML)', icon: BrainCircuit, color: 'bg-orange-50 text-orange-600' },
  { name: 'Digital Marketing', sub: '(SEO, Ads)', icon: Megaphone, color: 'bg-amber-50 text-amber-600' },
];

export default function Home() {
  const [heroIdx, setHeroIdx] = useState(0);
  const [labs, setLabs] = useState([]);
  const [locations, setLocations] = useState([]);
  const [courses, setCourses] = useState([]);
  const [activeCat, setActiveCat] = useState('All');
  const [testimonials, setTestimonials] = useState([]);
  const [testIdx, setTestIdx] = useState(0);
  const [stats, setStats] = useState({
    coursesCount: 0,
    totalEnrollments: 0,
    locationsCount: 0,
    avgRating: 0,
    productsCount: 0,
    liveClassesCount: 0,
    questionPapersCount: 0,
  });

  const sliderRef = useRef(null);

  const loadAll = () => {
    api.get('/labs').then((r) => setLabs(r.data)).catch(() => {});
    api.get('/locations').then((r) => setLocations(r.data)).catch(() => {});
    api.get('/courses').then((r) => setCourses(r.data)).catch(() => {});
    api.get('/public/stats').then((r) => setStats(r.data)).catch(() => {});
    api.get('/public/testimonials').then((r) => setTestimonials(r.data)).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  useRealtime(loadAll, ['labs', 'locations', 'courses', 'products', 'users', 'orders', 'live-classes', 'exams']);

  // Auto-play Hero Carousel
  useEffect(() => {
    const t = setInterval(() => {
      setHeroIdx((i) => (i + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(t);
  }, []);

  // Auto-play Testimonials Slider
  useEffect(() => {
    if (!testimonials.length) return;
    const t = setInterval(() => {
      setTestIdx((i) => (i + 1) % testimonials.length);
    }, 5500);
    return () => clearInterval(t);
  }, [testimonials.length]);

  const filteredCourses =
    activeCat === 'All' ? courses : courses.filter((c) => c.category === activeCat);

  const scrollCourses = (dir) => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  const slide = HERO_SLIDES[heroIdx];

  return (
    <div className="overflow-x-clip">
      {/* ANIMATED HERO CAROUSEL */}
      <section className={`${slide.gradient} transition-colors duration-700 pt-10 pb-14 lg:pt-14 lg:pb-16 relative`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={heroIdx}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="grid lg:grid-cols-12 gap-10 items-center"
            >
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-brand-100 shadow-sm text-xs font-bold text-[#4F35D6]">
                  <Sparkles className="w-3.5 h-3.5" />
                  {slide.badge}
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-[#16163B]">
                  {slide.titleTop} <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4F35D6] to-[#8966FF]">
                    {slide.titleAccent}
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
                  {slide.desc}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link
                    to={slide.primaryTo}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white font-bold text-sm shadow-soft hover:scale-[1.02] active:scale-[0.98] transition"
                  >
                    {slide.primaryText} <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={slide.secondaryTo}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-[#16163B] border border-slate-200 font-bold text-sm shadow-sm transition"
                  >
                    <span className="w-6 h-6 rounded-full bg-brand-50 text-[#4F35D6] flex items-center justify-center">
                      <Play className="w-3 h-3 fill-current" />
                    </span>
                    {slide.secondaryText}
                  </Link>
                </div>

                {/* Slide Controls */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => setHeroIdx((heroIdx - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                    className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-[#4F35D6] hover:border-[#4F35D6] transition"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {HERO_SLIDES.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setHeroIdx(i)}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          i === heroIdx ? 'w-7 bg-[#4F35D6]' : 'w-2 bg-slate-300 hover:bg-slate-400'
                        }`}
                        aria-label={`Slide ${i + 1}`}
                      />
                    ))}
                  </div>
                  <button
                    onClick={() => setHeroIdx((heroIdx + 1) % HERO_SLIDES.length)}
                    className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-[#4F35D6] hover:border-[#4F35D6] transition"
                    aria-label="Next slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Hero Visual with floating glass badges */}
              <div className="lg:col-span-6 relative">
                <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#EDE9FE] to-[#DDD6FE] p-3 shadow-2xl border border-white">
                  <img
                    src={slide.image}
                    alt={slide.titleAccent}
                    className="w-full h-[320px] sm:h-[390px] object-cover rounded-2xl"
                  />
                  <div className="absolute top-6 left-6 w-12 h-12 rounded-2xl bg-white/95 shadow-lg flex items-center justify-center text-[#4F35D6] animate-float">
                    <Atom className="w-6 h-6" />
                  </div>
                  <div className="absolute top-10 right-8 w-12 h-12 rounded-2xl bg-white/95 shadow-lg flex items-center justify-center text-[#5B3CE6] animate-float-delayed">
                    <Cpu className="w-6 h-6" />
                  </div>
                  <div className="absolute bottom-8 left-8 px-4 py-2.5 rounded-2xl bg-white/95 backdrop-blur shadow-xl flex items-center gap-2.5 animate-float">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-[#16163B]">Verified Certificates</div>
                      <div className="text-[10px] font-semibold text-slate-500">Live MongoDB Verification</div>
                    </div>
                  </div>
                  <div className="absolute bottom-8 right-8 w-11 h-11 rounded-2xl bg-white/95 shadow-lg flex items-center justify-center text-violet-600 animate-float-delayed">
                    <FlaskConical className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* 4 ANIMATED STATS BAR */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: BookOpen, value: `${stats.coursesCount}+`, label: 'Active Courses', color: 'bg-brand-50 text-[#4F35D6]' },
              { icon: Users, value: `${stats.totalEnrollments.toLocaleString('en-IN')}+`, label: 'Course Enrollments', color: 'bg-indigo-50 text-indigo-600' },
              { icon: MapPin, value: `${stats.locationsCount}`, label: 'Learning Centers', color: 'bg-violet-50 text-violet-600' },
              { icon: Star, value: `${stats.avgRating}/5`, label: 'Student Rating', color: 'bg-amber-50 text-amber-500' },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08, duration: 0.4 }}
                className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 card-pro flex items-center gap-4"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-[#16163B]">{stat.value}</div>
                  <div className="text-xs font-semibold text-slate-500">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* COURSERA-STYLE PARTNER & ECOSYSTEM MARQUEE */}
      <section className="py-7 bg-white border-y border-slate-100 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 mb-4 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Curriculum Aligned With Global STEAM &amp; Tech Ecosystems
          </p>
        </div>
        <div className="relative overflow-hidden">
          <div className="animate-marquee gap-10 items-center">
            {[...PARTNERS, ...PARTNERS].map((p, idx) => (
              <div
                key={idx}
                className="px-6 py-2.5 mx-2 rounded-xl bg-slate-50 border border-slate-100 text-sm font-extrabold text-slate-500 hover:text-[#4F35D6] hover:border-brand-200 transition whitespace-nowrap"
              >
                {p}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING COURSES SLIDER (COURSERA-GRADE CARDS) */}
      <section className="py-16 bg-[#F6F7FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-brand-50 text-[#4F35D6] text-[11px] font-bold mb-2">
                Most Popular Programs
              </span>
              <h2 className="text-3xl font-extrabold text-[#16163B]">Explore Trending Courses</h2>
              <p className="text-sm text-slate-500 mt-1">Structured video lectures, hands-on projects &amp; verified certificates</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => scrollCourses(-1)}
                className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:border-[#4F35D6] hover:text-[#4F35D6] transition"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => scrollCourses(1)}
                className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:border-[#4F35D6] hover:text-[#4F35D6] transition"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <Link
                to="/courses"
                className="ml-2 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold hover:bg-[#4128B8] transition"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Interactive Category Filter Pills */}
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-4 mb-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                onClick={() => setActiveCat(cat.name)}
                className={`shrink-0 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border text-left transition ${
                  activeCat === cat.name
                    ? 'bg-[#4F35D6] border-[#4F35D6] text-white shadow-soft'
                    : 'bg-white border-slate-200 text-[#16163B] hover:border-[#4F35D6]'
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${activeCat === cat.name ? 'bg-white/20 text-white' : cat.color}`}>
                  <cat.icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold leading-tight">{cat.name}</div>
                  <div className={`text-[10px] ${activeCat === cat.name ? 'text-brand-100' : 'text-slate-400'}`}>{cat.sub}</div>
                </div>
              </button>
            ))}
          </div>

          {/* Horizontal Coursera-Style Slider */}
          <div
            ref={sliderRef}
            className="flex gap-5 overflow-x-auto no-scrollbar pb-4 snap-x snap-mandatory scroll-smooth"
          >
            {filteredCourses.map((course) => (
              <Link
                key={course._id}
                to={`/courses/${course.slug}`}
                className="snap-start shrink-0 w-[290px] sm:w-[310px] bg-white rounded-3xl overflow-hidden shadow-card border border-slate-100 card-pro flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur text-[10px] font-extrabold text-[#4F35D6] uppercase">
                      {course.category}
                    </span>
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-bold">
                      <Award className="w-3 h-3 text-amber-400" /> Certificate
                    </span>
                  </div>
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-500">{course.instructorName}</span>
                      <span className="px-2 py-0.5 rounded-md bg-brand-50 text-[#4F35D6] font-bold">{course.level}</span>
                    </div>
                    <h3 className="font-extrabold text-base text-[#16163B] line-clamp-2 group-hover:text-[#4F35D6] transition">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2">{course.subtitle}</p>
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="flex items-center gap-1 font-extrabold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-current" /> {course.rating}
                    </span>
                    <span className="text-slate-400">({course.enrollmentsCount?.toLocaleString('en-IN')})</span>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-extrabold text-[#4F35D6]">₹{course.price}</span>
                    {course.originalPrice > course.price && (
                      <span className="ml-1.5 text-[11px] text-slate-400 line-through">₹{course.originalPrice}</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CAREER PATHWAYS / SPECIALIZATIONS */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-block px-3.5 py-1 rounded-full bg-brand-50 text-[#4F35D6] text-xs font-bold">
              Choose Your Career Goal
            </span>
            <h2 className="text-3xl font-extrabold text-[#16163B]">Role-Based Learning Pathways</h2>
            <p className="text-sm text-slate-500">Step-by-step specializations inspired by top global academies</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {CAREER_PATHS.map((path, idx) => (
              <motion.div
                key={path.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.45 }}
              >
                <Link
                  to={path.to}
                  className={`block h-full rounded-3xl p-7 text-white bg-gradient-to-br ${path.color} shadow-xl card-pro space-y-4`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
                    <path.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-white/80">{path.role}</div>
                    <h3 className="text-xl font-extrabold mt-1">{path.title}</h3>
                  </div>
                  <p className="text-sm text-white/85 leading-relaxed">{path.desc}</p>
                  <div className="pt-3 border-t border-white/20 flex items-center justify-between text-xs font-bold">
                    <span>{path.courses}</span>
                    <span className="inline-flex items-center gap-1">Explore <ArrowRight className="w-4 h-4" /></span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE CLASSES & TEST SERIES DUAL SPOTLIGHT */}
      <section className="py-12 bg-[#F6F7FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-8 shadow-card border border-slate-100 card-pro flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
                <Video className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-extrabold text-[#16163B]">GMeet Live Classes</h3>
              <p className="text-sm text-slate-600">
                <strong>{stats.liveClassesCount}</strong> scheduled &amp; live Google Meet sessions with real-time attendance tracking and mentor Q&amp;A.
              </p>
            </div>
            <Link to="/live-classes" className="inline-flex items-center gap-2 text-sm font-extrabold text-[#4F35D6] hover:underline">
              Join Live Sessions <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-card border border-slate-100 card-pro flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-extrabold text-[#16163B]">Test Series &amp; Exams</h3>
              <p className="text-sm text-slate-600">
                Attempt <strong>{stats.questionPapersCount}</strong> timed online question papers with instant scorecards, pass/fail badges, and solution keys.
              </p>
            </div>
            <Link to="/test-series" className="inline-flex items-center gap-2 text-sm font-extrabold text-[#4F35D6] hover:underline">
              Start Mock Examination <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ATL, ICT & STEAM LABS */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl font-extrabold text-[#16163B]">Our ATL Labs &amp; ICT Labs</h2>
            <p className="text-sm font-medium text-slate-500 mt-2">Experience. Experiment. Excel.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {labs.map((lab, idx) => (
              <motion.div
                key={lab._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <Link
                  to="/labs"
                  className="block group bg-white rounded-3xl overflow-hidden shadow-card border border-slate-100 card-pro"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={lab.image}
                      alt={lab.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                    />
                  </div>
                  <div className="p-5 text-center">
                    <h3 className="text-lg font-extrabold text-[#16163B]">{lab.name}</h3>
                    <p className="text-xs font-semibold text-slate-500 mt-0.5">({lab.subtitle})</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 ACADEMY LOCATIONS */}
      <section className="py-16 bg-[#F6F7FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-3xl font-extrabold text-[#16163B]">Our Locations</h2>
              <p className="text-sm text-slate-500 mt-1">{locations.length} Centers Across the Region</p>
            </div>
            <Link
              to="/locations"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#16163B] hover:border-[#4F35D6] hover:text-[#4F35D6] transition"
            >
              View All Locations <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {locations.map((loc) => (
              <Link
                to="/locations"
                key={loc._id}
                className="bg-white rounded-2xl overflow-hidden shadow-card border border-slate-100 card-pro group"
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
                    <MapPin className="w-4 h-4 text-rose-500" /> {loc.city}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">({loc.state})</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* DYNAMIC TESTIMONIALS SLIDER (FROM MONGODB) */}
      {testimonials.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full bg-brand-50 text-[#4F35D6] text-xs font-bold mb-2">
                Student Outcomes
              </span>
              <h2 className="text-3xl font-extrabold text-[#16163B]">What Our Learners Say</h2>
            </div>

            <div className="relative bg-[#F6F7FB] rounded-3xl p-8 sm:p-12 border border-slate-100 shadow-card">
              <Quote className="w-10 h-10 text-brand-200 mx-auto mb-4" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={testIdx}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-5"
                >
                  <p className="text-base sm:text-xl font-semibold text-[#16163B] max-w-3xl mx-auto leading-relaxed">
                    &ldquo;{testimonials[testIdx]?.quote}&rdquo;
                  </p>
                  <div className="flex items-center justify-center gap-1 text-amber-400">
                    {Array.from({ length: testimonials[testIdx]?.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <div className="flex items-center justify-center gap-3.5 pt-2">
                    <img
                      src={testimonials[testIdx]?.avatar}
                      alt={testimonials[testIdx]?.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
                    />
                    <div className="text-left">
                      <div className="font-extrabold text-sm text-[#16163B]">{testimonials[testIdx]?.name}</div>
                      <div className="text-xs text-slate-500">
                        {testimonials[testIdx]?.role} • {testimonials[testIdx]?.center}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="flex justify-center gap-2 mt-7">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setTestIdx(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === testIdx ? 'w-7 bg-[#4F35D6]' : 'w-2 bg-slate-300'
                    }`}
                    aria-label={`Testimonial ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ENTERPRISE / FOR SCHOOLS BANNER (COURSERA FOR BUSINESS STYLE) */}
      <section className="py-12 bg-[#F6F7FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="enterprise-gradient rounded-3xl p-8 sm:p-12 text-white grid lg:grid-cols-12 gap-8 items-center shadow-2xl">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-brand-200">
                <Building2 className="w-4 h-4" /> STEMkrit for Schools &amp; Institutions
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight">
                Launch Turnkey ATL, ICT &amp; STEAM Labs at Your Campus
              </h2>
              <div className="flex flex-wrap gap-5 text-xs font-semibold text-slate-200 pt-1">
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Complete Hardware Setup</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> LMS &amp; Live Mentorship</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Teacher Training</span>
              </div>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-white text-[#16163B] font-extrabold text-sm hover:bg-brand-50 transition shadow-xl"
              >
                Partner With Us <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* OUR STORE BANNER */}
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
