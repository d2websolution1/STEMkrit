import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  PlayCircle,
  CheckCircle2,
  Star,
  Clock,
  Award,
  Lock,
  ShoppingCart,
  MessageSquare,
  Send,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useRealtime } from '../../hooks/useRealtime';
import RazorpayModal from '../../components/RazorpayModal';

export default function CourseDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [course, setCourse] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [tab, setTab] = useState('curriculum');

  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const [discussions, setDiscussions] = useState([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [replyText, setReplyText] = useState({});

  const loadCourse = () => {
    api.get(`/courses/${slug}`).then((r) => {
      setCourse(r.data);
      const firstLesson = r.data.modules?.[0]?.lessons?.[0];
      if (firstLesson && !previewUrl) setPreviewUrl(firstLesson.videoUrl);
      api.get(`/courses/${r.data._id}/reviews`).then((rv) => setReviews(rv.data));
      api.get(`/courses/${r.data._id}/discussions`).then((ds) => setDiscussions(ds.data));
    });
  };

  useEffect(() => {
    loadCourse();
  }, [slug]);

  useRealtime(() => {
    if (course?._id) {
      api.get(`/courses/${course._id}/reviews`).then((rv) => setReviews(rv.data));
      api.get(`/courses/${course._id}/discussions`).then((ds) => setDiscussions(ds.data));
    }
  }, ['reviews', 'discussions', 'courses']);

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

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/auth');
    await api.post(`/courses/${course._id}/reviews`, { rating: reviewRating, comment: reviewComment });
    setReviewComment('');
    showToast('Review submitted! Thank you for your feedback.');
    loadCourse();
  };

  const submitQuestion = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/auth');
    await api.post(`/courses/${course._id}/discussions`, { question: newQuestion });
    setNewQuestion('');
    showToast('Question posted to course Q&A!');
    loadCourse();
  };

  const submitReply = async (discId) => {
    if (!user) return navigate('/auth');
    const text = (replyText[discId] || '').trim();
    if (!text) return;
    await api.post(`/discussions/${discId}/reply`, { text });
    setReplyText((prev) => ({ ...prev, [discId]: '' }));
    showToast('Reply posted!');
    loadCourse();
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
                <Star className="w-4 h-4 fill-current" /> {course.rating} ({reviews.length} Reviews)
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" /> {course.duration}
              </span>
              <span className="flex items-center gap-1">
                <Award className="w-4 h-4 text-[#4F35D6]" /> Shareable Certificate
              </span>
              <span>Instructor: <strong className="text-[#16163B]">{course.instructorName}</strong></span>
            </div>
          </div>

          {/* Preview Video */}
          {previewUrl && (
            <div className="bg-[#16163B] rounded-3xl overflow-hidden shadow-xl">
              <video src={previewUrl} controls className="w-full max-h-[380px] object-cover" />
              <div className="px-5 py-3 text-xs text-slate-300 font-medium">
                Free Preview Lecture — Enroll to unlock all modules and verified certificate
              </div>
            </div>
          )}

          {/* Tabs: Curriculum | Reviews | Q&A Discussions */}
          <div className="flex gap-2 border-b border-slate-200">
            {[
              { id: 'curriculum', label: 'Syllabus & Curriculum' },
              { id: 'reviews', label: `Reviews (${reviews.length})` },
              { id: 'qa', label: `Q&A Forum (${discussions.length})` },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-3 text-xs font-bold border-b-2 transition ${
                  tab === t.id
                    ? 'border-[#4F35D6] text-[#4F35D6]'
                    : 'border-transparent text-slate-500 hover:text-[#16163B]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'curriculum' && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-slate-100 space-y-4">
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
          )}

          {tab === 'reviews' && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-slate-100 space-y-6">
              <form onSubmit={submitReview} className="bg-slate-50 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#16163B]">Write a Review</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className={star <= reviewRating ? 'text-amber-400' : 'text-slate-300'}
                      >
                        <Star className="w-5 h-5 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  required
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your learning experience..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
                />
                <button className="px-5 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
                  Post Review
                </button>
              </form>

              <div className="space-y-3">
                {reviews.map((rv) => (
                  <div key={rv._id} className="p-4 rounded-2xl border border-slate-100 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#16163B]">{rv.userName}</span>
                      <span className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: rv.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{rv.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'qa' && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-slate-100 space-y-6">
              <form onSubmit={submitQuestion} className="flex gap-2">
                <input
                  required
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Ask a question to mentors & peers..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
                />
                <button className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
                  <Send className="w-3.5 h-3.5" /> Ask
                </button>
              </form>

              <div className="space-y-4">
                {discussions.map((d) => (
                  <div key={d._id} className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-3">
                    <div className="flex items-center gap-2 text-xs">
                      <MessageSquare className="w-4 h-4 text-[#4F35D6]" />
                      <strong className="text-[#16163B]">{d.userName}</strong>
                      <span className="px-2 py-0.5 rounded bg-brand-50 text-[#4F35D6] text-[10px] font-bold uppercase">
                        {d.userRole}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#16163B]">{d.question}</p>

                    {d.replies?.map((rep, idx) => (
                      <div key={idx} className="ml-6 p-3 rounded-xl bg-white border border-slate-100 text-xs space-y-1">
                        <div className="font-bold text-[#4F35D6]">
                          {rep.userName} <span className="text-[10px] text-slate-400 uppercase ml-1">({rep.userRole})</span>
                        </div>
                        <p className="text-slate-600">{rep.text}</p>
                      </div>
                    ))}

                    <div className="ml-6 flex gap-2">
                      <input
                        placeholder="Write a reply..."
                        value={replyText[d._id] || ''}
                        onChange={(e) => setReplyText((prev) => ({ ...prev, [d._id]: e.target.value }))}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => submitReply(d._id)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#16163B] text-white text-xs font-bold"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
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
                  onClick={() => {
                    addItem({
                      itemType: 'course',
                      itemId: course._id,
                      title: course.title,
                      price: course.price,
                      image: course.thumbnail,
                    });
                    showToast('Added course to cart!');
                  }}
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
          showToast('Enrolled successfully! Welcome to the course.');
          navigate(`/student/learn/${course._id}`);
        }}
      />
    </div>
  );
}
