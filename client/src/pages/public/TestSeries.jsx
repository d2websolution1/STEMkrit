import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Clock, CheckCircle2, Award, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useRealtime } from '../../hooks/useRealtime';

export default function TestSeries() {
  const [series, setSeries] = useState([]);
  const [papers, setPapers] = useState([]);
  const [selectedSeries, setSelectedSeries] = useState('All');
  const { user } = useAuth();
  const navigate = useNavigate();

  const load = () => {
    api.get('/exams/series?publishedOnly=true').then((r) => setSeries(r.data));
    api.get('/exams/papers?publishedOnly=true').then((r) => setPapers(r.data));
  };

  useEffect(() => {
    load();
  }, []);

  useRealtime(load, ['exams']);

  const filteredPapers =
    selectedSeries === 'All'
      ? papers
      : papers.filter((p) => (p.testSeries?._id || p.testSeries) === selectedSeries);

  const startExam = (paperId) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    navigate(`/student/exam/${paperId}`);
  };

  return (
    <div className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="store-banner-gradient rounded-3xl p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-lg">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold mb-3">
              <Award className="w-3.5 h-3.5" /> Online Examinations &amp; Mock Papers
            </span>
            <h1 className="text-3xl font-extrabold">Test Series &amp; Question Papers</h1>
            <p className="text-sm text-brand-100 mt-1">
              Attempt timed online examinations, get instant scores &amp; detailed solution keys
            </p>
          </div>
          <div className="text-xs font-bold bg-white/15 px-4 py-2.5 rounded-xl">
            {series.length} Test Series • {papers.length} Question Papers
          </div>
        </div>

        {/* Test Series Cards */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#16163B]">Available Test Series</h2>
            {selectedSeries !== 'All' && (
              <button
                onClick={() => setSelectedSeries('All')}
                className="text-xs font-bold text-[#4F35D6] hover:underline"
              >
                Show All Question Papers
              </button>
            )}
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {series.map((s) => (
              <div
                key={s._id}
                onClick={() => setSelectedSeries(s._id)}
                className={`cursor-pointer bg-white rounded-2xl p-6 shadow-card border transition space-y-3 ${
                  selectedSeries === s._id ? 'border-[#4F35D6] ring-2 ring-brand-100' : 'border-slate-100 hover:border-brand-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg bg-brand-50 text-[#4F35D6] text-[11px] font-bold">
                    {s.category}
                  </span>
                  <span className="text-xs font-bold text-emerald-600">
                    {s.price === 0 ? 'FREE' : `₹${s.price}`}
                  </span>
                </div>
                <h3 className="font-extrabold text-base text-[#16163B]">{s.title}</h3>
                <p className="text-xs text-slate-500">{s.description}</p>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>{s.papersCount} Question Papers</span>
                  <span>{s.totalQuestions} Questions</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Question Papers / Online Examination List */}
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-[#16163B]">Question Papers &amp; Examinations</h2>
          <div className="grid md:grid-cols-2 gap-5">
            {filteredPapers.map((p) => (
              <div
                key={p._id}
                className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-[#4F35D6] uppercase">
                    {p.testSeries?.title || p.subject}
                  </span>
                  <h3 className="font-extrabold text-base text-[#16163B]">{p.title}</h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-[#4F35D6]" /> {p.questionsCount} Questions
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#4F35D6]" /> {p.durationMinutes} Mins
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {p.totalMarks} Marks
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => startExam(p._id)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white text-xs font-bold shrink-0 shadow-soft transition"
                >
                  Start Exam <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
