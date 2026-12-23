import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PlayCircle, CheckCircle2, Star, Clock, Award, Lock, ShoppingCart } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import RazorpayModal from '../../components/RazorpayModal';

export default function CourseDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { addItem } = useCart();
  const [course, setCourse] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    api.get(`/courses/${slug}`).then((r) => {
      setCourse(r.data);
      const firstLesson = r.data.modules?.[0]?.lessons?.[0];
      if (firstLesson) setPreviewUrl(firstLesson.videoUrl);
    });
  }, [slug]);

  if (!course) {
    return <div className="p-16 text-center text-slate-500">Loading course...</div>;
  }

  const isEnrolled = user?.enrolledCourses?.some(
    (e) => (e.course?._id || e.course) === course._id
  );

  const handleBuyNow = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setCheckoutOpen(true);
  };

  return (
    <div className="py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8">
        {/* Left Main Content */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-slate-100 space-y-4">
            <span className="inline-block px-3 py-1 rounded-lg bg-brand-50 text-[#4F35D6] text-xs font-bold">
              {course.category} • {course.level}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#16163B]">{course.title}</h1>
            <p className="text-slate-600">{course.description}</p>

            <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-500 pt-2">
              <span className="flex items-center gap-1 text-amber-500 font-bold">
                <Star className="w-4 h-4 fill-current" /> {course.rating} Rating
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" /> {course.duration}
              </span>
              <span className="flex items-center gap-1">
                <Award className="w-4 h-4 text-[#4F35D6]" /> Certificate Included
              </span>
              <span>Instructor: <strong className="text-[#16163B]">{course.instructorName}</strong></span>
            </div>
          </div>

          {/* Preview Video */}
          {previewUrl && (
            <div className="bg-[#16163B] rounded-3xl overflow-hidden shadow-xl">
              <video src={previewUrl} controls className="w-full max-h-[380px] object-cover" />
              <div className="px-5 py-3 text-xs text-slate-300 font-medium">
                Free Preview Lecture — Enroll to unlock all modules and certificate
              </div>
            </div>
          )}

          {/* Curriculum */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-slate-100 space-y-4">
            <h2 className="text-xl font-extrabold text-[#16163B]">Course Curriculum</h2>
            <div className="space-y-4">
              {course.modules?.map((mod) => (
                <div key={mod._id} className="border border-slate-100 rounded-2xl overflow-hidden">
                  <div className="bg-slate-50 px-5 py-3 font-bold text-sm text-[#16163B]">
                    {mod.title}
                  </div>
                  <div className="divide-y divide-slate-100">
                    {mod.lessons.map((lesson) => (
                      <div key={lesson._id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-3">
                          {lesson.isFreePreview || isEnrolled ? (
                            <PlayCircle className="w-4 h-4 text-[#4F35D6]" />
                          ) : (
                            <Lock className="w-4 h-4 text-slate-400" />
                          )}
                          <span className="font-medium text-slate-700">{lesson.title}</span>
                        </div>
                        <span className="text-xs text-slate-400 font-semibold">{lesson.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar Purchase Card */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-5">
            <img src={course.thumbnail} alt={course.title} className="w-full h-44 object-cover rounded-2xl" />
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#16163B]">₹{course.price}</span>
              {course.originalPrice > course.price && (
                <span className="text-sm text-slate-400 line-through">₹{course.originalPrice}</span>
              )}
            </div>

            {isEnrolled ? (
              <button
                onClick={() => navigate(`/student/learn/${course._id}`)}
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition"
              >
                Continue Learning →
              </button>
            ) : (
              <div className="space-y-2.5">
                <button
                  onClick={handleBuyNow}
                  className="w-full py-3.5 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white font-bold text-sm shadow-soft transition"
                >
                  Enroll &amp; Pay with Razorpay
                </button>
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
                  className="w-full py-3 rounded-xl border border-slate-200 text-[#16163B] font-bold text-sm hover:bg-slate-50 flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" /> Add to Cart
                </button>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <div className="text-xs font-bold text-[#16163B] uppercase">What&apos;s Included</div>
              {(course.highlights || []).map((h) => (
                <div key={h} className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  {h}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <RazorpayModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={[{ itemType: 'course', itemId: course._id, title: course.title, price: course.price, quantity: 1 }]}
        totalAmount={course.price}
        onSuccess={async () => {
          setCheckoutOpen(false);
          await refreshUser();
          navigate(`/student/learn/${course._id}`);
        }}
      />
    </div>
  );
}
