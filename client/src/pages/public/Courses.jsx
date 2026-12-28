import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Star, Clock, Users, Heart, ShoppingCart, SlidersHorizontal, RotateCcw } from 'lucide-react';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useRealtime } from '../../hooks/useRealtime';
import { useToast } from '../../context/ToastContext';

const CATEGORIES = [
  'All Categories',
  'Web Development',
  'Data Science',
  'Robotics & IoT',
  'AI & Machine Learning',
  'Digital Marketing',
];

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allCourses, setAllCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [levelFilter, setLevelFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const activeCat = searchParams.get('category') || 'All Categories';
  const { addItem } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();

  const fetchCourses = () => {
    setLoading(true);
    api
      .get('/courses')
      .then((r) => setAllCourses(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  useRealtime(fetchCourses, ['courses']);

  const filtered = useMemo(() => {
    let list = [...allCourses];
    if (activeCat !== 'All Categories' && activeCat !== 'All') {
      list = list.filter((c) => c.category === activeCat);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          (c.subtitle || '').toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
      );
    }
    if (levelFilter !== 'All') list = list.filter((c) => c.level === levelFilter);
    if (typeFilter === 'Free') list = list.filter((c) => c.isFree || c.price === 0);
    if (typeFilter === 'Paid') list = list.filter((c) => !c.isFree && c.price > 0);

    if (sortBy === 'popular') list.sort((a, b) => (b.enrollmentsCount || 0) - (a.enrollmentsCount || 0));
    if (sortBy === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (sortBy === 'priceLow') list.sort((a, b) => (a.price || 0) - (b.price || 0));
    if (sortBy === 'priceHigh') list.sort((a, b) => (b.price || 0) - (a.price || 0));
    return list;
  }, [allCourses, activeCat, search, levelFilter, typeFilter, sortBy]);

  const counts = useMemo(
    () => ({
      Beginner: allCourses.filter((c) => c.level === 'Beginner').length,
      Intermediate: allCourses.filter((c) => c.level === 'Intermediate').length,
      Advanced: allCourses.filter((c) => c.level === 'Advanced').length,
      Free: allCourses.filter((c) => c.isFree || c.price === 0).length,
      Paid: allCourses.filter((c) => !c.isFree && c.price > 0).length,
    }),
    [allCourses]
  );

  const resetFilters = () => {
    setSearch('');
    setLevelFilter('All');
    setTypeFilter('All');
    setSortBy('popular');
    setSearchParams({});
  };

  const toggleWishlist = async (courseId) => {
    if (!user) return showToast('Please login to save courses to wishlist.', 'info');
    try {
      const { data } = await api.post(`/student/wishlist/${courseId}`);
      showToast(data.saved ? 'Saved to Wishlist!' : 'Removed from Wishlist');
    } catch {
      showToast('Could not update wishlist', 'error');
    }
  };

  return (
    <div className="py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Hero Banner matching Ref 2 (Ria LMS) */}
        <div className="bg-gradient-to-r from-[#F3F0FF] via-white to-[#EDE9FE] rounded-3xl p-8 border border-brand-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#16163B]">
              Explore Our <span className="text-[#4F35D6]">Courses</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">
              Discover expert-led STEAM courses, master job-ready skills, and earn verified QR certificates.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold text-[#4F35D6] bg-white px-5 py-3 rounded-2xl shadow-sm border border-brand-100">
            <span>{allCourses.length} Live Courses</span>
            <span className="text-slate-300">|</span>
            <span>{counts.Paid} Paid</span>
            <span className="text-slate-300">|</span>
            <span>{counts.Free} Free</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-7">
          {/* LEFT SIDEBAR FILTERS (Ref 2 Ria LMS Style) */}
          <aside className="lg:col-span-3">
            <div className="sticky top-24 bg-white rounded-3xl p-5 shadow-card border border-slate-100 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-sm text-[#16163B]">
                  <SlidersHorizontal className="w-4 h-4 text-[#4F35D6]" /> Filters
                </span>
                <button onClick={resetFilters} className="text-xs font-bold text-[#4F35D6] hover:underline inline-flex items-center gap-1">
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600">Search</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search courses..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600">Category</label>
                <select
                  value={activeCat}
                  onChange={(e) => {
                    const next = new URLSearchParams(searchParams);
                    if (e.target.value === 'All Categories') next.delete('category');
                    else next.set('category', e.target.value);
                    setSearchParams(next);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-600">Level</div>
                {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                  <label key={lvl} className="flex items-center justify-between text-xs cursor-pointer">
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <input
                        type="radio"
                        name="lvl"
                        checked={levelFilter === lvl}
                        onChange={() => setLevelFilter(lvl)}
                        className="accent-[#4F35D6]"
                      />
                      {lvl === 'All' ? 'All Levels' : lvl}
                    </span>
                    {lvl !== 'All' && <span className="text-[11px] text-slate-400">({counts[lvl]})</span>}
                  </label>
                ))}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-600">Type</div>
                {['All', 'Free', 'Paid'].map((tp) => (
                  <label key={tp} className="flex items-center justify-between text-xs cursor-pointer">
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <input
                        type="radio"
                        name="type"
                        checked={typeFilter === tp}
                        onChange={() => setTypeFilter(tp)}
                        className="accent-[#4F35D6]"
                      />
                      {tp === 'All' ? 'All Types' : tp}
                    </span>
                    {tp !== 'All' && <span className="text-[11px] text-slate-400">({counts[tp]})</span>}
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* RIGHT CATALOG GRID */}
          <div className="lg:col-span-9 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-semibold text-slate-500">
                Showing <strong className="text-[#16163B]">{filtered.length}</strong> of {allCourses.length} courses
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 font-semibold">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 font-bold text-[#16163B]"
                >
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                  <option value="priceLow">Price: Low to High</option>
                  <option value="priceHigh">Price: High to Low</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map((n) => <div key={n} className="h-80 bg-white rounded-2xl animate-pulse" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center text-slate-500 shadow-card">
                No courses match your filters. Try clicking <strong>Reset</strong>.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map((course, idx) => (
                  <div
                    key={course._id}
                    className="bg-white rounded-2xl overflow-hidden shadow-card border border-slate-100 card-pro flex flex-col justify-between group"
                  >
                    <div>
                      <Link to={`/courses/${course.slug}`} className="block relative h-40 overflow-hidden">
                        <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                        <span className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold text-white ${idx === 0 ? 'bg-emerald-500' : idx === 1 ? 'bg-[#4F35D6]' : 'bg-indigo-600'}`}>
                          {idx === 0 ? 'BEST SELLER' : idx === 1 ? 'POPULAR' : 'TRENDING'}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            toggleWishlist(course._id);
                          }}
                          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white hover:bg-rose-500 transition"
                        >
                          <Heart className="w-4 h-4" />
                        </button>
                      </Link>
                      <div className="p-4 space-y-2">
                        <div className="flex flex-wrap gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-brand-50 text-[#4F35D6] text-[10px] font-bold">{course.category}</span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">{course.level}</span>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-600 text-[10px] font-bold">
                            {course.isFree || course.price === 0 ? 'Free' : 'Paid'}
                          </span>
                        </div>
                        <Link to={`/courses/${course.slug}`} className="block font-extrabold text-sm text-[#16163B] line-clamp-2 hover:text-[#4F35D6]">
                          {course.title}
                        </Link>
                        <div className="text-[11px] text-slate-500 font-semibold">{course.instructorName}</div>
                        <div className="flex items-center gap-3 text-[11px] text-slate-500">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {course.duration}</span>
                          <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {course.enrollmentsCount?.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="flex items-center gap-1 text-xs font-extrabold text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-current" /> {course.rating}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-[#4F35D6]">
                          {course.isFree || course.price === 0 ? 'FREE' : `₹${course.price}`}
                        </span>
                        <button
                          onClick={() => {
                            addItem({
                              itemType: 'course',
                              itemId: course._id,
                              title: course.title,
                              price: course.price,
                              image: course.thumbnail,
                            });
                            showToast('Course added to cart!');
                          }}
                          className="p-1.5 rounded-lg bg-brand-50 text-[#4F35D6] hover:bg-[#4F35D6] hover:text-white transition"
                          title="Add to Cart"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
