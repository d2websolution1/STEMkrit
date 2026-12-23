import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, PlayCircle, Award, ArrowLeft } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function VideoLearning() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [certUnlocked, setCertUnlocked] = useState(false);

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
  };

  useEffect(() => {
    load();
  }, [courseId]);

  useRealtime(load, ['courses', 'student']);

  const markComplete = async (lessonId) => {
    const { data } = await api.post('/student/progress', { courseId, lessonId });
    setEnrollment((prev) => ({ ...prev, ...data.enrollment }));
    if (data.certificate) setCertUnlocked(true);
  };

  if (!course) return <div className="p-10 text-slate-500">Loading video player...</div>;

  const completed = enrollment?.completedLessons || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/student/courses" className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold text-[#16163B]">{course.title}</h1>
            <p className="text-xs text-slate-500">Progress: {enrollment?.progress || 0}% Completed</p>
          </div>
        </div>
        {(enrollment?.progress === 100 || certUnlocked) && (
          <Link
            to="/student/certificates"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
          >
            <Award className="w-4 h-4" /> Download Certificate
          </Link>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#16163B] rounded-2xl overflow-hidden shadow-xl">
            {activeLesson && (
              <video key={activeLesson._id} src={activeLesson.videoUrl} controls className="w-full aspect-video" />
            )}
          </div>
          {activeLesson && (
            <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-base text-[#16163B]">{activeLesson.title}</h2>
                <p className="text-xs text-slate-500">Duration: {activeLesson.duration}</p>
              </div>
              <button
                onClick={() => markComplete(activeLesson._id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                  completed.includes(activeLesson._id)
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-[#4F35D6] text-white hover:bg-[#4128B8]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {completed.includes(activeLesson._id) ? 'Completed' : 'Mark as Completed'}
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-4 max-h-[560px] overflow-y-auto">
          <h3 className="font-extrabold text-sm text-[#16163B]">Course Lectures</h3>
          {course.modules?.map((mod) => (
            <div key={mod._id} className="space-y-2">
              <div className="text-xs font-bold text-slate-400 uppercase">{mod.title}</div>
              {mod.lessons.map((lesson) => {
                const isDone = completed.includes(lesson._id);
                const isActive = activeLesson?._id === lesson._id;
                return (
                  <button
                    key={lesson._id}
                    onClick={() => setActiveLesson(lesson)}
                    className={`w-full text-left p-3 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold transition ${
                      isActive ? 'bg-brand-50 text-[#4F35D6]' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <PlayCircle className="w-4 h-4 text-[#4F35D6] shrink-0" />
                      )}
                      <span className="truncate">{lesson.title}</span>
                    </span>
                    <span className="text-[11px] text-slate-400">{lesson.duration}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
