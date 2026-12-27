import { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  FilePlus2,
  CheckCircle2,
  Sparkles,
  Edit3,
  Globe,
  EyeOff,
  Share2,
  Copy,
  AlertCircle,
  X,
} from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';
import { useToast } from '../../context/ToastContext';

const TOPICS = ['Web Development', 'Data Science', 'Robotics & IoT', 'AI & Machine Learning', 'Digital Marketing', 'All STEAM'];

export default function AdminTestSeries() {
  const [series, setSeries] = useState([]);
  const [papers, setPapers] = useState([]);
  const [showSeriesForm, setShowSeriesForm] = useState(false);
  const [showPaperForm, setShowPaperForm] = useState(false);
  const [activePaper, setActivePaper] = useState(null);
  const [builderTab, setBuilderTab] = useState('manual');
  const [editingQId, setEditingQId] = useState(null);
  const [error, setError] = useState('');
  const [autoLoading, setAutoLoading] = useState(false);
  const { showToast } = useToast();

  const [seriesForm, setSeriesForm] = useState({
    title: '',
    category: 'Web Development',
    difficulty: 'Beginner',
    description: '',
    price: 0,
    isPublished: true,
  });

  const [paperForm, setPaperForm] = useState({
    title: '',
    testSeries: '',
    subject: 'STEAM Assessment',
    durationMinutes: 30,
    passingPercentage: 40,
    isPublished: true,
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

  const [autoForm, setAutoForm] = useState({
    topic: 'Web Development',
    count: 5,
    marksPerQuestion: 4,
  });

  const load = async () => {
    try {
      const [sRes, pRes] = await Promise.all([
        api.get('/exams/series'),
        api.get('/exams/papers?includeAnswers=true'),
      ]);
      setSeries(sRes.data);
      setPapers(pRes.data);
      if (sRes.data[0] && !paperForm.testSeries) {
        setPaperForm((f) => ({ ...f, testSeries: sRes.data[0]._id }));
      }
      if (activePaper) {
        const refreshed = pRes.data.find((p) => p._id === activePaper._id);
        if (refreshed) setActivePaper(refreshed);
      }
    } catch {
      showToast('Failed to load test series data', 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  useRealtime(load, ['exams']);

  const createSeries = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/exams/series', seriesForm);
      showToast(seriesForm.isPublished ? 'Test Series published!' : 'Test Series saved as Draft!');
      setShowSeriesForm(false);
      setSeriesForm({ title: '', category: 'Web Development', difficulty: 'Beginner', description: '', price: 0, isPublished: true });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save test series');
    }
  };

  const toggleSeriesPublish = async (s) => {
    try {
      await api.put(`/exams/series/${s._id}`, { isPublished: !s.isPublished });
      showToast(!s.isPublished ? 'Test Series is now LIVE for students!' : 'Test Series moved to Draft.');
      load();
    } catch {
      showToast('Could not update publish status', 'error');
    }
  };

  const createPaper = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/exams/papers', { ...paperForm, questions: [] });
      showToast('Question Paper created! Add questions manually or auto-generate.');
      setShowPaperForm(false);
      setPaperForm({ ...paperForm, title: '' });
      await load();
      setActivePaper({ ...data, questions: [] });
      setBuilderTab('auto');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create question paper');
    }
  };

  const togglePaperPublish = async (p) => {
    try {
      await api.put(`/exams/papers/${p._id}`, { isPublished: !p.isPublished });
      showToast(!p.isPublished ? 'Question Paper published to students!' : 'Question Paper moved to Draft.');
      load();
    } catch {
      showToast('Could not update publish status', 'error');
    }
  };

  const saveManualQuestion = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      questionText: questionForm.questionText.trim(),
      options: [questionForm.opt0, questionForm.opt1, questionForm.opt2, questionForm.opt3].map((o) => o.trim()).filter(Boolean),
      correctOptionIndex: Number(questionForm.correctOptionIndex),
      marks: Number(questionForm.marks) || 4,
      explanation: questionForm.explanation.trim(),
    };
    if (payload.options.length < 2) {
      setError('Please enter at least 2 answer options.');
      return;
    }
    try {
      if (editingQId) {
        await api.put(`/exams/papers/${activePaper._id}/questions/${editingQId}`, payload);
        showToast('Question updated!');
      } else {
        await api.post(`/exams/papers/${activePaper._id}/questions`, payload);
        showToast('Manual question added!');
      }
      setEditingQId(null);
      setQuestionForm({ questionText: '', opt0: '', opt1: '', opt2: '', opt3: '', correctOptionIndex: 0, marks: 4, explanation: '' });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save question');
    }
  };

  const handleAutoGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setAutoLoading(true);
    try {
      const { data } = await api.post(`/exams/papers/${activePaper._id}/auto-generate`, autoForm);
      showToast(`Auto-generated ${data.addedCount} questions into this paper!`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not auto-generate questions');
    } finally {
      setAutoLoading(false);
    }
  };

  const deleteQuestion = async (qId) => {
    if (!confirm('Remove this question from the paper?')) return;
    try {
      await api.delete(`/exams/papers/${activePaper._id}/questions/${qId}`);
      showToast('Question removed');
      await load();
    } catch {
      showToast('Failed to delete question', 'error');
    }
  };

  const startEditQuestion = (q) => {
    setEditingQId(q._id);
    setBuilderTab('manual');
    setQuestionForm({
      questionText: q.questionText || '',
      opt0: q.options?.[0] || '',
      opt1: q.options?.[1] || '',
      opt2: q.options?.[2] || '',
      opt3: q.options?.[3] || '',
      correctOptionIndex: q.correctOptionIndex ?? 0,
      marks: q.marks || 4,
      explanation: q.explanation || '',
    });
  };

  const deleteSeries = async (id) => {
    if (!confirm('Delete test series and all its question papers?')) return;
    await api.delete(`/exams/series/${id}`);
    showToast('Test series deleted');
    load();
  };

  const deletePaper = async (id) => {
    if (!confirm('Delete this question paper?')) return;
    await api.delete(`/exams/papers/${id}`);
    if (activePaper?._id === id) setActivePaper(null);
    showToast('Question paper deleted');
    load();
  };

  const copyExamLink = async (p) => {
    const url = `${window.location.origin}/student/exam/${p._id}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Exam link copied! Share with students.');
    } catch {
      showToast(url, 'info');
    }
  };

  const shareWhatsApp = (p) => {
    const url = `${window.location.origin}/student/exam/${p._id}`;
    const text = `📝 *STEMkrit Online Exam*\n📌 *${p.title}*\n⏱ Duration: ${p.durationMinutes} mins | Questions: ${p.questions?.length || 0}\n\n🔗 Start Exam: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#16163B]">Test Series &amp; Question Papers</h1>
          <p className="text-xs text-slate-500">
            Publish test series, create question papers, and build MCQs manually or via Auto-Generate
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setError('');
              setShowSeriesForm((s) => !s);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white text-xs font-bold shadow-soft transition"
          >
            <Plus className="w-4 h-4" /> New Test Series
          </button>
          <button
            onClick={() => {
              setError('');
              setShowPaperForm((s) => !s);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16163B] hover:bg-navy-800 text-white text-xs font-bold transition"
          >
            <FilePlus2 className="w-4 h-4" /> New Question Paper
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* Create Test Series Form */}
      {showSeriesForm && (
        <form onSubmit={createSeries} className="bg-white rounded-3xl p-6 shadow-card border border-brand-100 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-[#16163B]">Create &amp; Publish Test Series</h2>
            <button type="button" onClick={() => setShowSeriesForm(false)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Test Series Title *</label>
              <input required placeholder="e.g. Full-Stack MERN Mock Series" value={seriesForm.title} onChange={(e) => setSeriesForm({ ...seriesForm, title: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Category</label>
              <select value={seriesForm.category} onChange={(e) => setSeriesForm({ ...seriesForm, category: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
                {TOPICS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Difficulty</label>
              <select value={seriesForm.difficulty} onChange={(e) => setSeriesForm({ ...seriesForm, difficulty: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
                {['Beginner', 'Intermediate', 'Advanced'].map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Price (₹0 = Free)</label>
              <input type="number" min={0} value={seriesForm.price} onChange={(e) => setSeriesForm({ ...seriesForm, price: Number(e.target.value) })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600">Description *</label>
            <textarea required rows={2} placeholder="Describe syllabus and topics covered..." value={seriesForm.description} onChange={(e) => setSeriesForm({ ...seriesForm, description: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#16163B] cursor-pointer">
            <input type="checkbox" checked={seriesForm.isPublished} onChange={(e) => setSeriesForm({ ...seriesForm, isPublished: e.target.checked })} className="rounded accent-[#4F35D6]" />
            Publish immediately (visible to students)
          </label>
          <div className="flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Save Test Series</button>
            <button type="button" onClick={() => setShowSeriesForm(false)} className="px-5 py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
          </div>
        </form>
      )}

      {/* Create Question Paper Form */}
      {showPaperForm && (
        <form onSubmit={createPaper} className="bg-white rounded-3xl p-6 shadow-card border border-brand-100 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base text-[#16163B]">Create New Question Paper</h2>
            <button type="button" onClick={() => setShowPaperForm(false)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Question Paper Title *</label>
              <input required placeholder="e.g. React Hooks Assessment Paper 2" value={paperForm.title} onChange={(e) => setPaperForm({ ...paperForm, title: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Select Test Series *</label>
              <select required value={paperForm.testSeries} onChange={(e) => setPaperForm({ ...paperForm, testSeries: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
                {series.map((s) => <option key={s._id} value={s._id}>{s.title}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Subject</label>
              <input value={paperForm.subject} onChange={(e) => setPaperForm({ ...paperForm, subject: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Duration (mins)</label>
                <input type="number" min={5} required value={paperForm.durationMinutes} onChange={(e) => setPaperForm({ ...paperForm, durationMinutes: Number(e.target.value) })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Pass %</label>
                <input type="number" min={1} max={100} required value={paperForm.passingPercentage} onChange={(e) => setPaperForm({ ...paperForm, passingPercentage: Number(e.target.value) })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
              </div>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#16163B] cursor-pointer">
            <input type="checkbox" checked={paperForm.isPublished} onChange={(e) => setPaperForm({ ...paperForm, isPublished: e.target.checked })} className="rounded accent-[#4F35D6]" />
            Publish immediately
          </label>
          <div className="flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Create &amp; Add Questions</button>
            <button type="button" onClick={() => setShowPaperForm(false)} className="px-5 py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
          </div>
        </form>
      )}

      {/* Test Series Cards with Publish Toggle */}
      <div className="grid md:grid-cols-3 gap-5">
        {series.map((s) => (
          <div key={s._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 card-pro space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#4F35D6] bg-brand-50 px-2.5 py-0.5 rounded-lg">{s.category}</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => toggleSeriesPublish(s)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                    s.isPublished ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  {s.isPublished ? <><Globe className="w-3 h-3" /> Published</> : <><EyeOff className="w-3 h-3" /> Draft</>}
                </button>
                <button onClick={() => deleteSeries(s._id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <h3 className="font-extrabold text-sm text-[#16163B]">{s.title}</h3>
            <p className="text-xs text-slate-500 line-clamp-2">{s.description}</p>
            <div className="text-xs font-semibold text-slate-600 pt-1 border-t border-slate-100 flex justify-between">
              <span>{s.papersCount} Papers • {s.totalQuestions} MCQs</span>
              <span className="text-[#4F35D6]">{s.price === 0 ? 'FREE' : `₹${s.price}`}</span>
            </div>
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
              <th className="p-4">Questions</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {papers.map((p) => (
              <tr key={p._id} className="hover:bg-slate-50/60">
                <td className="p-4">
                  <div className="font-bold text-[#16163B]">{p.title}</div>
                  <div className="text-[11px] text-slate-400">{p.durationMinutes} mins • Pass {p.passingPercentage}%</div>
                </td>
                <td className="p-4 text-xs text-slate-600">{p.testSeries?.title}</td>
                <td className="p-4 text-xs font-bold text-[#4F35D6]">{p.questions?.length || 0} MCQs ({p.totalMarks} Marks)</td>
                <td className="p-4">
                  <button
                    onClick={() => togglePaperPublish(p)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      p.isPublished ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                    }`}
                  >
                    {p.isPublished ? <><Globe className="w-3 h-3" /> Published</> : <><EyeOff className="w-3 h-3" /> Draft</>}
                  </button>
                </td>
                <td className="p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      onClick={() => {
                        setActivePaper(p);
                        setEditingQId(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#4F35D6] text-white text-xs font-bold hover:bg-[#4128B8]"
                    >
                      Manual / Auto Questions
                    </button>
                    <button onClick={() => copyExamLink(p)} className="p-2 rounded-lg bg-slate-100 text-slate-700" title="Copy Exam Link">
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => shareWhatsApp(p)} className="p-2 rounded-lg bg-emerald-50 text-emerald-700" title="Share Exam on WhatsApp">
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deletePaper(p._id)} className="p-2 rounded-lg bg-rose-50 text-rose-600" title="Delete">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* QUESTION BUILDER (MANUAL + AUTO-GENERATE) */}
      {activePaper && (
        <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-brand-200 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-extrabold text-lg text-[#16163B]">
                Question Builder: {activePaper.title}
              </h2>
              <p className="text-xs text-slate-500">
                {activePaper.questions?.length || 0} Questions currently added • Add manually or auto-generate
              </p>
            </div>
            <button onClick={() => setActivePaper(null)} className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-600">
              Close
            </button>
          </div>

          {/* Mode Toggle Tabs */}
          <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-1">
            <button
              type="button"
              onClick={() => setBuilderTab('manual')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                builderTab === 'manual' ? 'bg-white text-[#4F35D6] shadow-sm' : 'text-slate-500'
              }`}
            >
              ✍️ Manual Question Creator
            </button>
            <button
              type="button"
              onClick={() => setBuilderTab('auto')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
                builderTab === 'auto' ? 'bg-[#4F35D6] text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Auto-Generate Questions
            </button>
          </div>

          {/* AUTO-GENERATE PANEL */}
          {builderTab === 'auto' && (
            <form onSubmit={handleAutoGenerate} className="bg-brand-50/70 border border-brand-200 rounded-2xl p-5 space-y-4">
              <div className="text-xs font-bold text-[#4F35D6]">
                ⚡ Automatically generate unique MCQs with answers &amp; explanations from the STEMkrit Question Bank
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Topic / Subject</label>
                  <select
                    value={autoForm.topic}
                    onChange={(e) => setAutoForm({ ...autoForm, topic: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                  >
                    {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Number of Questions</label>
                  <select
                    value={autoForm.count}
                    onChange={(e) => setAutoForm({ ...autoForm, count: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                  >
                    {[3, 5, 8, 10].map((n) => <option key={n} value={n}>{n} Questions</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Marks per Question</label>
                  <input
                    type="number"
                    min={1}
                    value={autoForm.marksPerQuestion}
                    onChange={(e) => setAutoForm({ ...autoForm, marksPerQuestion: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <button
                disabled={autoLoading}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white text-xs font-bold shadow-soft disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                {autoLoading ? 'Generating...' : `Auto-Generate ${autoForm.count} Questions`}
              </button>
            </form>
          )}

          {/* MANUAL QUESTION FORM */}
          {builderTab === 'manual' && (
            <form onSubmit={saveManualQuestion} className="bg-slate-50 rounded-2xl p-5 space-y-3 border border-slate-100">
              <div className="text-xs font-bold text-[#16163B]">
                {editingQId ? 'Editing Existing Question' : 'Add a New Manual Question'}
              </div>
              <input
                required
                placeholder="Enter Question Text..."
                value={questionForm.questionText}
                onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <input required placeholder="Option A" value={questionForm.opt0} onChange={(e) => setQuestionForm({ ...questionForm, opt0: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
                <input required placeholder="Option B" value={questionForm.opt1} onChange={(e) => setQuestionForm({ ...questionForm, opt1: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
                <input placeholder="Option C" value={questionForm.opt2} onChange={(e) => setQuestionForm({ ...questionForm, opt2: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
                <input placeholder="Option D" value={questionForm.opt3} onChange={(e) => setQuestionForm({ ...questionForm, opt3: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <select value={questionForm.correctOptionIndex} onChange={(e) => setQuestionForm({ ...questionForm, correctOptionIndex: Number(e.target.value) })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm">
                  <option value={0}>Correct: Option A</option>
                  <option value={1}>Correct: Option B</option>
                  <option value={2}>Correct: Option C</option>
                  <option value={3}>Correct: Option D</option>
                </select>
                <input type="number" min={1} required placeholder="Marks" value={questionForm.marks} onChange={(e) => setQuestionForm({ ...questionForm, marks: Number(e.target.value) })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
                <input placeholder="Explanation (shown after exam)" value={questionForm.explanation} onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
              </div>
              <div className="flex gap-2">
                <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
                  {editingQId ? 'Update Question' : '+ Add Manual Question'}
                </button>
                {editingQId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingQId(null);
                      setQuestionForm({ questionText: '', opt0: '', opt1: '', opt2: '', opt3: '', correctOptionIndex: 0, marks: 4, explanation: '' });
                    }}
                    className="px-4 py-2.5 rounded-xl border bg-white text-xs font-bold"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          )}

          {/* EXISTING QUESTIONS LIST */}
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {activePaper.questions?.map((q, idx) => (
              <div key={q._id || idx} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="font-bold text-sm text-[#16163B]">
                    Q{idx + 1}. {q.questionText}{' '}
                    <span className="text-xs text-[#4F35D6]">({q.marks} Marks)</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => startEditQuestion(q)} className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#4F35D6]" title="Edit Question">
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deleteQuestion(q._id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600" title="Delete Question">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                  {q.options.map((opt, oi) => (
                    <span key={oi} className={oi === q.correctOptionIndex ? 'text-emerald-600 font-bold inline-flex items-center gap-1' : ''}>
                      {oi === q.correctOptionIndex && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {String.fromCharCode(65 + oi)}. {opt}
                    </span>
                  ))}
                </div>
                {q.explanation && (
                  <div className="text-[11px] text-slate-500">
                    <strong>Explanation:</strong> {q.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
