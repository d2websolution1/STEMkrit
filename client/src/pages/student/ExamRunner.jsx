import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock, CheckCircle2, XCircle, ArrowLeft, Award } from 'lucide-react';
import api from '../../api/axios';

export default function ExamRunner() {
  const { paperId } = useParams();
  const [paper, setPaper] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/exams/papers/${paperId}`).then((r) => {
      setPaper(r.data);
      setAnswers(new Array(r.data.questions?.length || 0).fill(-1));
      setSecondsLeft((r.data.durationMinutes || 20) * 60);
    });
  }, [paperId]);

  useEffect(() => {
    if (!paper || result || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          submitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [paper, result, secondsLeft > 0]);

  const submitExam = async () => {
    if (submitting || result) return;
    setSubmitting(true);
    try {
      const totalDuration = (paper.durationMinutes || 20) * 60;
      const { data } = await api.post(`/exams/papers/${paperId}/submit`, {
        answers,
        timeTakenSeconds: Math.max(0, totalDuration - secondsLeft),
      });
      setResult(data);
    } finally {
      setSubmitting(false);
    }
  };

  if (!paper) return <div className="p-10 text-slate-500">Loading examination paper...</div>;

  if (result) {
    const { attempt, review } = result;
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl p-8 shadow-card border border-slate-100 text-center space-y-4">
          <Award className={`w-14 h-14 mx-auto ${attempt.passed ? 'text-emerald-500' : 'text-amber-500'}`} />
          <h1 className="text-2xl font-extrabold text-[#16163B]">{attempt.paperTitle} — Result</h1>
          <div className="text-4xl font-extrabold text-[#4F35D6]">
            {attempt.score} / {attempt.totalMarks} ({attempt.percentage}%)
          </div>
          <div className={`text-sm font-bold ${attempt.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
            {attempt.passed ? 'Congratulations! You Passed the Examination.' : 'Keep Practicing! Try again to improve your score.'}
          </div>
          <Link
            to="/student/exams"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Test Series
          </Link>
        </div>

        <div className="space-y-3">
          <h2 className="font-extrabold text-lg text-[#16163B]">Answer Key &amp; Review</h2>
          {review.map((item, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-2">
              <div className="flex items-start justify-between gap-4">
                <div className="font-bold text-sm text-[#16163B]">
                  Q{idx + 1}. {item.questionText}
                </div>
                {item.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-2 text-xs">
                {item.options.map((opt, oi) => (
                  <div
                    key={oi}
                    className={`p-2.5 rounded-xl border ${
                      oi === item.correctOptionIndex
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700 font-bold'
                        : oi === item.selectedOptionIndex
                        ? 'border-rose-300 bg-rose-50 text-rose-700 font-bold'
                        : 'border-slate-100 text-slate-600'
                    }`}
                  >
                    {String.fromCharCode(65 + oi)}. {opt}
                  </div>
                ))}
              </div>
              {item.explanation && (
                <p className="text-xs text-slate-500 pt-1">
                  <strong>Explanation:</strong> {item.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const questions = paper.questions || [];
  const q = questions[currentIdx];
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-extrabold text-lg text-[#16163B]">{paper.title}</h1>
          <p className="text-xs text-slate-500">{paper.instructions}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-50 text-[#4F35D6] font-extrabold text-sm">
            <Clock className="w-4 h-4" /> {mins}:{secs}
          </div>
          <button
            onClick={submitExam}
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
          >
            {submitting ? 'Submitting...' : 'Submit Exam'}
          </button>
        </div>
      </div>

      {q ? (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-5">
            <div className="flex justify-between text-xs font-bold text-[#4F35D6]">
              <span>Question {currentIdx + 1} of {questions.length}</span>
              <span>{q.marks || 4} Marks</span>
            </div>
            <h2 className="text-lg font-extrabold text-[#16163B]">{q.questionText}</h2>
            <div className="space-y-2.5">
              {q.options.map((opt, oi) => (
                <button
                  key={oi}
                  type="button"
                  onClick={() => {
                    const next = [...answers];
                    next[currentIdx] = oi;
                    setAnswers(next);
                  }}
                  className={`w-full text-left p-4 rounded-xl border text-sm font-semibold transition ${
                    answers[currentIdx] === oi
                      ? 'border-[#4F35D6] bg-brand-50 text-[#4F35D6]'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="font-extrabold mr-2">{String.fromCharCode(65 + oi)}.</span> {opt}
                </button>
              ))}
            </div>
            <div className="flex justify-between pt-3">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => i - 1)}
                className="px-4 py-2 rounded-xl border text-xs font-bold disabled:opacity-40"
              >
                ← Previous
              </button>
              <button
                disabled={currentIdx === questions.length - 1}
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-4">
            <h3 className="font-extrabold text-sm text-[#16163B]">Question Palette</h3>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-10 rounded-xl text-xs font-bold transition ${
                    currentIdx === idx
                      ? 'ring-2 ring-[#4F35D6] bg-brand-50 text-[#4F35D6]'
                      : answers[idx] !== -1
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-10 text-center text-slate-500">
          This question paper has no questions yet. Ask Admin to add questions.
        </div>
      )}
    </div>
  );
}
