import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function StudentExams() {
  const [papers, setPapers] = useState([]);
  const [attempts, setAttempts] = useState([]);

  const load = () => {
    api.get('/exams/papers?publishedOnly=true').then((r) => setPapers(r.data));
    api.get('/exams/attempts/my').then((r) => setAttempts(r.data));
  };

  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['exams', 'exam-attempts']);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#16163B]">Test Series &amp; Online Examinations</h1>
        <p className="text-xs text-slate-500">Take timed question papers and track your exam scores</p>
      </div>

      {/* Available Question Papers */}
      <div className="grid md:grid-cols-2 gap-5">
        {papers.map((p) => (
          <div key={p._id} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-[#4F35D6] uppercase">
                {p.testSeries?.title || p.subject}
              </span>
              <h2 className="font-extrabold text-base text-[#16163B]">{p.title}</h2>
              <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-[#4F35D6]" /> {p.questionsCount} Questions
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#4F35D6]" /> {p.durationMinutes} Mins
                </span>
                <span>Total: {p.totalMarks} Marks</span>
              </div>
            </div>
            <Link
              to={`/student/exam/${p._id}`}
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white text-xs font-bold"
            >
              Start Examination <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>

      {/* My Exam Attempts */}
      <div className="space-y-3">
        <h2 className="font-extrabold text-lg text-[#16163B]">My Past Examination Results</h2>
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-4">Question Paper</th>
                <th className="p-4">Score</th>
                <th className="p-4">Percentage</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {attempts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-xs text-slate-500">
                    No exam attempts yet. Start an examination above!
                  </td>
                </tr>
              ) : (
                attempts.map((a) => (
                  <tr key={a._id}>
                    <td className="p-4 font-bold text-[#16163B]">{a.paperTitle}</td>
                    <td className="p-4 font-extrabold text-[#4F35D6]">{a.score} / {a.totalMarks}</td>
                    <td className="p-4 font-bold">{a.percentage}%</td>
                    <td className="p-4">
                      {a.passed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                          <CheckCircle2 className="w-4 h-4" /> Passed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600">
                          <XCircle className="w-4 h-4" /> Needs Retry
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-xs text-slate-500">{new Date(a.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
