import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Star, Clock, Users, Heart, ShoppingCart } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = [
  'All',
  'Web Development',
  'Data Science',
  'Robotics & IoT',
  'AI & Machine Learning',
  'Digital Marketing',
];

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const activeCat = searchParams.get('category') || 'All';
  const { addItem } = useCart();
  const { user } = useAuth();

  const fetchCourses = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeCat !== 'All') params.set('category', activeCat);
    if (search.trim()) params.set('search', search.trim());
    api
      .get(`/courses?${params.toString()}`)
      .then((r) => setCourses(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCourses();
  }, [activeCat, search]);

  useRealtime(fetchCourses, ['courses']);

  const toggleWishlist = async (courseId) => {
    if (!user) return alert('Please login to save courses to your wishlist.');
    try {
      const { data } = await api.post(`/student/wishlist/${courseId}`);
      alert(data.saved ? 'Added to Wishlist!' : 'Removed from Wishlist');
    } catch {
      alert('Could not update wishlist');
    }
  };

  return (
    <div className="py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#16163B]">Explore Courses</h1>
            <p className="text-sm text-slate-500 mt-1">
              Tutor LMS-powered video courses with hands-on projects and certificates
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                if (cat === 'All') next.delete('category');
                else next.set('category', cat);
                setSearchParams(next);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeCat === cat
                  ? 'bg-[#4F35D6] text-white shadow-soft'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-[#4F35D6]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 bg-white rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-slate-500">
            No courses found matching your filter.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course._id}
                className="bg-white rounded-2xl overflow-hidden shadow-card border border-slate-100 flex flex-col justify-between hover:-translate-y-1 transition"
              >
                <div>
                  <Link to={`/courses/${course.slug}`} className="block relative h-44">
                    <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 text-[11px] font-bold text-[#4F35D6]">
                      {course.category}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        toggleWishlist(course._id);
                      }}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-rose-500 hover:bg-white"
                      title="Save to Wishlist"
                    >
                      <Heart className="w-4 h-4" />
                    </button>
                  </Link>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-[#4F35D6]">{course.level}</span>
                      <span className="flex items-center gap-1 font-bold text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-current" /> {course.rating}
                      </span>
                    </div>
                    <Link to={`/courses/${course.slug}`} className="block font-extrabold text-base text-[#16163B] hover:text-[#4F35D6]">
                      {course.title}
                    </Link>
                    <p className="text-xs text-slate-500 line-clamp-2">{course.subtitle}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {course.duration}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> {course.enrollmentsCount?.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-lg font-extrabold text-[#16163B]">₹{course.price}</span>
                    {course.originalPrice > course.price && (
                      <span className="ml-2 text-xs text-slate-400 line-through">₹{course.originalPrice}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        addItem({
                          itemType: 'course',
                          itemId: course._id,
                          title: course.title,
                          price: course.price,
                          image: course.thumbnail,
                        })
                      }
                      className="p-2 rounded-xl border border-slate-200 text-[#4F35D6] hover:bg-brand-50"
                      title="Add to Cart"
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                    <Link
                      to={`/courses/${course.slug}`}
                      className="px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold hover:bg-[#4128B8]"
                    >
                      View Course
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
