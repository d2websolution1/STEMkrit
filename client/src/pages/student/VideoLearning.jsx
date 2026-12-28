import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  PlayCircle,
  Award,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Gauge,
  Bookmark,
} from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

export default function VideoLearning() {
  const { courseId } = useParams();
  const videoRef = useRef(null);
  const { showToast } = useToast();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [speed, setSpeed] = useState(1);
  const [quality, setQuality] = useState('1080p HD');
  const [tab, setTab] = useState('overview');
  const [personalNote, setPersonalNote] = useState('');

  const load = async () => {
    const [courseRes, dashRes] = await Promise.all([
      api.get(`/courses/${courseId}`),
      api.get('/student/dashboard'),
    ]);
    setCourse(courseRes.data);
    const enr = dashRes.data.enrolledCourses.find((e) => e.course._id === courseId);
    setEnrollment(enr);
    if (!activeLesson) {
      const first = courseRes.data.modules?.[0]?.lessons?.[0];
      if (first) setActiveLesson(first);
    }
    api.post(`/lms/track-view/${courseId}`).catch(() => {});
  };

  useEffect(() => {
    load();
  }, [courseId]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = speed;
  }, [speed, activeLesson]);

  useEffect(() => {
    if (!activeLesson) return;
    const savedNote = localStorage.getItem(`stemkrit_note_${activeLesson._id}`) || '';
    setPersonalNote(savedNote);
  }, [activeLesson?._id]);

  const flatLessons = course?.modules?.flatMap((m) => m.lessons) || [];
  const currentIdx = flatLessons.findIndex((l) => l._id === activeLesson?._id);

  const handleTimeUpdate = () => {
    if (activeLesson && videoRef.current) {
      localStorage.setItem(`stemkrit_pos_${activeLesson._id}`, String(videoRef.current.currentTime));
    }
  };

  const handleLoadedMetadata = () => {
    if (activeLesson && videoRef.current) {
      const saved = Number(localStorage.getItem(`stemkrit_pos_${activeLesson._id}`) || 0);
      if (saved > 3 && saved < videoRef.current.duration - 2) {
        videoRef.current.currentTime = saved;
      }
      videoRef.current.playbackRate = speed;
    }
  };

  const markComplete = async (lessonId) => {
    const { data } = await api.post('/student/progress', { courseId, lessonId });
    setEnrollment((prev) => ({ ...prev, ...data.enrollment }));
    if (data.certificate) {
      showToast('Course 100% Complete! Verified Certificate unlocked!');
    } else {
      showToast('Lesson marked complete! +25 XP earned!');
    }
  };

  const saveNote = () => {
    if (!activeLesson) return;
    localStorage.setItem(`stemkrit_note_${activeLesson._id}`, personalNote);
    showToast('Personal lesson note saved!');
  };

  if (!course) return <div className="p-10 text-slate-500">Loading video player...</div>;

  const completed = enrollment?.completedLessons || [];
  const progress = enrollment?.progress || 0;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb Bar (Ref 6/7 T-Course / Codelingo style) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/student/courses" className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:border-[#4F35D6]">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="text-[11px] font-semibold text-slate-400">
              My Courses &gt; {course.category} &gt; <span className="text-[#4F35D6]">{course.title}</span>
            </div>
            <h1 className="text-xl font-extrabold text-[#16163B]">{activeLesson?.title || course.title}</h1>
          </div>
        </div>
        {progress === 100 && (
          <Link to="/student/certificates" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-lg">
            <Award className="w-4 h-4" /> Download Verified Certificate
          </Link>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* LEFT VIDEO PLAYER & TABS */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#16163B] rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
            {activeLesson && (
              <video
                ref={videoRef}
                key={activeLesson._id}
                src={activeLesson.videoUrl}
                controls
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                className="w-full aspect-video bg-black"
              />
            )}
            {/* Pro Player Controls Strip */}
            <div className="px-5 py-3 bg-[#141238] text-white flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <button
                  disabled={currentIdx <= 0}
                  onClick={() => setActiveLesson(flatLessons[currentIdx - 1])}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <button
                  disabled={currentIdx < 0 || currentIdx >= flatLessons.length - 1}
                  onClick={() => setActiveLesson(flatLessons[currentIdx + 1])}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-brand-300" />
                  <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="bg-white/10 rounded-lg px-2 py-1 text-white font-bold">
                    {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => <option key={s} value={s} className="text-black">{s}x</option>)}
                  </select>
                </label>
                <select value={quality} onChange={(e) => setQuality(e.target.value)} className="bg-white/10 rounded-lg px-2 py-1 text-white font-bold">
                  {['1080p HD', '720p HD', '480p SD'].map((q) => <option key={q} value={q} className="text-black">{q}</option>)}
                </select>
                {activeLesson && (
                  <button
                    onClick={() => markComplete(activeLesson._id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-bold transition ${
                      completed.includes(activeLesson._id) ? 'bg-emerald-500 text-white' : 'bg-[#5B3CE6] hover:bg-[#4F35D6] text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {completed.includes(activeLesson._id) ? 'Completed' : 'Complete'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Tabs under video (Ref 7 Codelingo style) */}
          <div className="bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-4">
            <div className="flex gap-2 border-b border-slate-100 pb-2">
              {['overview', 'notes', 'resources'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
                    tab === t ? 'bg-brand-50 text-[#4F35D6]' : 'text-slate-500 hover:text-[#16163B]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {tab === 'overview' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-extrabold text-sm text-[#16163B]">About This Course</div>
                  <span className="text-xs font-semibold text-[#4F35D6]">Mentor: {course.instructorName}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{course.description}</p>
              </div>
            )}

            {tab === 'notes' && (
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#16163B]">
                  <Bookmark className="w-4 h-4 text-[#4F35D6]" /> Personal Notes (Auto-linked to this lecture)
                </div>
                <textarea
                  rows={4}
                  value={personalNote}
                  onChange={(e) => setPersonalNote(e.target.value)}
                  placeholder="Jot down key formulas, code snippets, or timestamps..."
                  className="w-full p-3.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
                />
                <button onClick={saveNote} className="px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
                  Save Note
                </button>
              </div>
            )}

            {tab === 'resources' && (
              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div>
                  <div className="font-bold text-sm text-[#16163B]">Course Study Notes &amp; Reference PDF</div>
                  <div className="text-xs text-slate-500">Printable summary &amp; hands-on lab guide</div>
                </div>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
                >
                  <Download className="w-4 h-4" /> Download / Print Notes
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PROGRESS & CURRICULUM (Ref 6 T-Course style) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl p-5 shadow-card border border-slate-100 space-y-3">
            <div className="flex justify-between items-center text-sm font-extrabold text-[#16163B]">
              <span>Your Study Progress</span>
              <span className="text-[#4F35D6]">{progress}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-brand-100 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-[#4F35D6] to-[#8966FF] transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
            <div className="flex justify-between text-[10px] font-bold text-slate-400">
              <span>25%</span><span>50%</span><span>75%</span><span>100%</span>
            </div>
            <div className="text-[11px] bg-brand-50 text-[#4F35D6] p-3 rounded-xl font-semibold">
              {completed.length} / {flatLessons.length} lessons completed • Resumes automatically where you left off!
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 shadow-card border border-slate-100 space-y-4 max-h-[470px] overflow-y-auto">
            <h3 className="font-extrabold text-sm text-[#16163B]">Course Completion</h3>
            {course.modules?.map((mod) => (
              <div key={mod._id} className="space-y-2">
                <div className="text-[11px] font-bold text-slate-400 uppercase">{mod.title}</div>
                {mod.lessons.map((lesson) => {
                  const isDone = completed.includes(lesson._id);
                  const isActive = activeLesson?._id === lesson._id;
                  return (
                    <button
                      key={lesson._id}
                      onClick={() => setActiveLesson(lesson)}
                      className={`w-full text-left p-3.5 rounded-2xl flex items-center justify-between gap-2 text-xs font-bold transition ${
                        isActive
                          ? 'bg-[#5B3CE6] text-white shadow-soft'
                          : 'bg-slate-50 hover:bg-brand-50 text-[#16163B]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        {isDone ? (
                          <CheckCircle2 className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-emerald-500'}`} />
                        ) : (
                          <PlayCircle className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#4F35D6]'}`} />
                        )}
                        <span className="truncate">{lesson.title}</span>
                      </span>
                      <span className={`text-[10px] shrink-0 ${isActive ? 'text-brand-100' : 'text-slate-400'}`}>
                        {lesson.duration}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
