import { useEffect, useState } from 'react';
import { Plus, Trash2, FilePlus2, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function AdminTestSeries() {
  const [series, setSeries] = useState([]);
  const [papers, setPapers] = useState([]);
  const [showSeriesForm, setShowSeriesForm] = useState(false);
  const [showPaperForm, setShowPaperForm] = useState(false);
  const [activePaper, setActivePaper] = useState(null);

  const [seriesForm, setSeriesForm] = useState({
    title: '',
    category: 'Web Development',
    difficulty: 'Beginner',
    description: '',
    price: 0,
  });

  const [paperForm, setPaperForm] = useState({
    title: '',
    testSeries: '',
    subject: 'STEAM Assessment',
    durationMinutes: 30,
    passingPercentage: 40,
  });

  const [questionForm, setQuestionForm] = useState({
    questionText: '',
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correctOptionIndex: 0,
    marks: 4,
    explanation: '',
  });

  const load = () => {
    api.get('/exams/series').then((r) => {
      setSeries(r.data);
      if (r.data[0] && !paperForm.testSeries) {
        setPaperForm((f) => ({ ...f, testSeries: r.data[0]._id }));
      }
    });
    api.get('/exams/papers?includeAnswers=true').then((r) => setPapers(r.data));
  };

  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['exams']);

  const createSeries = async (e) => {
    e.preventDefault();
    await api.post('/exams/series', seriesForm);
    setShowSeriesForm(false);
    setSeriesForm({ title: '', category: 'Web Development', difficulty: 'Beginner', description: '', price: 0 });
    load();
  };

  const createPaper = async (e) => {
    e.preventDefault();
    await api.post('/exams/papers', { ...paperForm, questions: [] });
    setShowPaperForm(false);
    setPaperForm({ ...paperForm, title: '' });
    load();
  };

  const addQuestion = async (e) => {
    e.preventDefault();
    await api.post(`/exams/papers/${activePaper._id}/questions`, {
      questionText: questionForm.questionText,
      options: [questionForm.opt0, questionForm.opt1, questionForm.opt2, questionForm.opt3].filter(Boolean),
      correctOptionIndex: Number(questionForm.correctOptionIndex),
      marks: Number(questionForm.marks),
      explanation: questionForm.explanation,
    });
    setQuestionForm({
      questionText: '',
      opt0: '',
      opt1: '',
      opt2: '',
      opt3: '',
      correctOptionIndex: 0,
      marks: 4,
      explanation: '',
    });
    load();
    const updated = await api.get(`/exams/papers?includeAnswers=true`);
    setActivePaper(updated.data.find((p) => p._id === activePaper._id) || null);
  };

  const deleteSeries = async (id) => {
    if (!confirm('Delete test series and its papers?')) return;
    await api.delete(`/exams/series/${id}`);
    load();
  };

  const deletePaper = async (id) => {
    if (!confirm('Delete this question paper?')) return;
    await api.delete(`/exams/papers/${id}`);
    if (activePaper?._id === id) setActivePaper(null);
    load();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#16163B]">Test Series &amp; Question Papers</h1>
          <p className="text-xs text-slate-500">Create test series, question papers, and build MCQ examination banks</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowSeriesForm((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" /> New Test Series
          </button>
          <button
            onClick={() => setShowPaperForm((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16163B] text-white text-xs font-bold"
          >
            <FilePlus2 className="w-4 h-4" /> New Question Paper
          </button>
        </div>
      </div>

      {/* Create Test Series Form */}
      {showSeriesForm && (
        <form onSubmit={createSeries} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 grid sm:grid-cols-2 gap-4">
          <input required placeholder="Test Series Title" value={seriesForm.title} onChange={(e) => setSeriesForm({ ...seriesForm, title: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <select value={seriesForm.category} onChange={(e) => setSeriesForm({ ...seriesForm, category: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
            {['Web Development', 'Data Science', 'Robotics & IoT', 'AI & Machine Learning', 'Digital Marketing', 'All STEAM'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select value={seriesForm.difficulty} onChange={(e) => setSeriesForm({ ...seriesForm, difficulty: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
            {['Beginner', 'Intermediate', 'Advanced'].map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <input type="number" placeholder="Price (0 = Free)" value={seriesForm.price} onChange={(e) => setSeriesForm({ ...seriesForm, price: Number(e.target.value) })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <textarea required rows={2} placeholder="Description" value={seriesForm.description} onChange={(e) => setSeriesForm({ ...seriesForm, description: e.target.value })} className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <div className="sm:col-span-2 flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Save Test Series</button>
            <button type="button" onClick={() => setShowSeriesForm(false)} className="px-5 py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
          </div>
        </form>
      )}

      {/* Create Question Paper Form */}
      {showPaperForm && (
        <form onSubmit={createPaper} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 grid sm:grid-cols-2 gap-4">
          <input required placeholder="Question Paper Title" value={paperForm.title} onChange={(e) => setPaperForm({ ...paperForm, title: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <select required value={paperForm.testSeries} onChange={(e) => setPaperForm({ ...paperForm, testSeries: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
            {series.map((s) => (
              <option key={s._id} value={s._id}>{s.title}</option>
            ))}
          </select>
          <input placeholder="Subject" value={paperForm.subject} onChange={(e) => setPaperForm({ ...paperForm, subject: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input type="number" required placeholder="Duration (mins)" value={paperForm.durationMinutes} onChange={(e) => setPaperForm({ ...paperForm, durationMinutes: Number(e.target.value) })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <input type="number" required placeholder="Pass %" value={paperForm.passingPercentage} onChange={(e) => setPaperForm({ ...paperForm, passingPercentage: Number(e.target.value) })} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div className="sm:col-span-2 flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Create Question Paper</button>
            <button type="button" onClick={() => setShowPaperForm(false)} className="px-5 py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
          </div>
        </form>
      )}

      {/* Test Series Cards */}
      <div className="grid md:grid-cols-3 gap-5">
        {series.map((s) => (
          <div key={s._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#4F35D6]">{s.category}</span>
              <button onClick={() => deleteSeries(s._id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <h3 className="font-extrabold text-sm text-[#16163B]">{s.title}</h3>
            <p className="text-xs text-slate-500">{s.papersCount} Papers • {s.totalQuestions} Questions</p>
          </div>
        ))}
      </div>

      {/* Question Papers Table */}
      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">Question Paper</th>
              <th className="p-4">Test Series</th>
              <th className="p-4">Duration</th>
              <th className="p-4">Questions</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {papers.map((p) => (
              <tr key={p._id}>
                <td className="p-4 font-bold text-[#16163B]">{p.title}</td>
                <td className="p-4 text-xs text-slate-600">{p.testSeries?.title}</td>
                <td className="p-4 text-xs">{p.durationMinutes} mins</td>
                <td className="p-4 text-xs font-bold text-[#4F35D6]">{p.questions?.length || 0} MCQs ({p.totalMarks} Marks)</td>
                <td className="p-4 flex items-center gap-2">
                  <button
                    onClick={() => setActivePaper(p)}
                    className="px-3 py-1.5 rounded-lg bg-brand-50 text-[#4F35D6] text-xs font-bold"
                  >
                    Manage Questions
                  </button>
                  <button onClick={() => deletePaper(p._id)} className="p-2 rounded-lg bg-rose-50 text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Question Builder */}
      {activePaper && (
        <div className="bg-white rounded-3xl p-6 shadow-card border border-brand-200 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-lg text-[#16163B]">
              Question Builder: {activePaper.title} ({activePaper.questions?.length || 0} Questions)
            </h2>
            <button onClick={() => setActivePaper(null)} className="text-xs font-bold text-slate-500">Close</button>
          </div>

          <form onSubmit={addQuestion} className="bg-slate-50 rounded-2xl p-5 space-y-3">
            <input
              required
              placeholder="Enter Question Text..."
              value={questionForm.questionText}
              onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
            />
            <div className="grid sm:grid-cols-2 gap-3">
              <input required placeholder="Option A (0)" value={questionForm.opt0} onChange={(e) => setQuestionForm({ ...questionForm, opt0: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
              <input required placeholder="Option B (1)" value={questionForm.opt1} onChange={(e) => setQuestionForm({ ...questionForm, opt1: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
              <input required placeholder="Option C (2)" value={questionForm.opt2} onChange={(e) => setQuestionForm({ ...questionForm, opt2: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
              <input required placeholder="Option D (3)" value={questionForm.opt3} onChange={(e) => setQuestionForm({ ...questionForm, opt3: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <select value={questionForm.correctOptionIndex} onChange={(e) => setQuestionForm({ ...questionForm, correctOptionIndex: Number(e.target.value) })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm">
                <option value={0}>Correct: Option A</option>
                <option value={1}>Correct: Option B</option>
                <option value={2}>Correct: Option C</option>
                <option value={3}>Correct: Option D</option>
              </select>
              <input type="number" required placeholder="Marks" value={questionForm.marks} onChange={(e) => setQuestionForm({ ...questionForm, marks: Number(e.target.value) })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
              <input placeholder="Solution Explanation (optional)" value={questionForm.explanation} onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
            </div>
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
              + Add Question to Paper
            </button>
          </form>

          <div className="space-y-2.5">
            {activePaper.questions?.map((q, idx) => (
              <div key={q._id || idx} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-1">
                <div className="font-bold text-sm text-[#16163B]">
                  Q{idx + 1}. {q.questionText} <span className="text-xs text-[#4F35D6]">({q.marks} Marks)</span>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                  {q.options.map((opt, oi) => (
                    <span key={oi} className={oi === q.correctOptionIndex ? 'text-emerald-600 font-bold flex items-center gap-1' : ''}>
                      {oi === q.correctOptionIndex && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {String.fromCharCode(65 + oi)}. {opt}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
