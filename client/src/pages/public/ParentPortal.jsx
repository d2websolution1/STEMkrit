import { useState } from 'react';
import { ShieldCheck, BookOpen, Award, Wallet, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';

export default function ParentPortal() {
  const [studentEmail, setStudentEmail] = useState('student@stemkrit.com');
  const [accessCode, setAccessCode] = useState('PAR-2026');
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const handleLookup = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/lms/parent/lookup', { studentEmail, accessCode });
      setReport(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load student report.');
      setReport(null);
    }
  };

  return (
    <div className="py-12 hero-gradient min-h-[78vh]">
      <div className="max-w-5xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-white shadow-lg flex items-center justify-center mx-auto text-[#4F35D6]">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#16163B]">STEMkrit Parent Portal</h1>
          <p className="text-sm text-slate-600">Track your child&apos;s live attendance, course progress, exam results &amp; fee receipts</p>
        </div>

        <form onSubmit={handleLookup} className="bg-white rounded-3xl p-6 shadow-xl border border-slate-100 grid sm:grid-cols-3 gap-3">
          <input required type="email" value={studentEmail} onChange={(e) => setStudentEmail(e.target.value)} placeholder="Student Email" className="px-4 py-3 rounded-xl border border-slate-200 text-sm" />
          <input required value={accessCode} onChange={(e) => setAccessCode(e.target.value)} placeholder="Parent Code (Demo: PAR-2026)" className="px-4 py-3 rounded-xl border border-slate-200 text-sm font-mono" />
          <button className="py-3 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white font-bold text-sm">
            View Student Report
          </button>
        </form>

        {error && <div className="p-4 rounded-2xl bg-rose-50 text-rose-600 text-xs font-bold text-center">{error}</div>}

        {report && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100">
                <div className="text-xs text-slate-500">Student</div>
                <div className="text-lg font-extrabold text-[#16163B]">{report.student.name}</div>
                <div className="text-[11px] text-[#4F35D6] font-bold">{report.student.center} Center</div>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100">
                <div className="text-xs text-slate-500">Overall Progress</div>
                <div className="text-2xl font-extrabold text-[#4F35D6]">{report.overallProgress}%</div>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100">
                <div className="text-xs text-slate-500">Study Streak / XP</div>
                <div className="text-xl font-extrabold text-amber-500">🔥 {report.student.streakDays}d • {report.student.xp} XP</div>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100">
                <div className="text-xs text-slate-500">Live Classes Attended</div>
                <div className="text-2xl font-extrabold text-emerald-600">{report.classesAttended.length}</div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-3">
                <div className="font-extrabold text-sm text-[#16163B] flex items-center gap-2"><BookOpen className="w-4 h-4 text-[#4F35D6]" /> Course Progress</div>
                {report.enrolledCourses.map((e) => (
                  <div key={e.course._id} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span>{e.course.title}</span><span className="text-[#4F35D6]">{e.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-[#4F35D6]" style={{ width: `${e.progress}%` }} /></div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-3">
                <div className="font-extrabold text-sm text-[#16163B] flex items-center gap-2"><Award className="w-4 h-4 text-emerald-500" /> Exam Results &amp; Certificates</div>
                {report.examAttempts.map((a) => (
                  <div key={a._id} className="flex justify-between text-xs p-2.5 rounded-xl bg-slate-50">
                    <span className="font-bold">{a.paperTitle}</span>
                    <span className={a.passed ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
                      {a.score}/{a.totalMarks} ({a.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {report.admissions?.length > 0 && (
              <div className="bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-3">
                <div className="font-extrabold text-sm text-[#16163B] flex items-center gap-2"><Wallet className="w-4 h-4 text-[#4F35D6]" /> Admission &amp; Fees</div>
                {report.admissions.map((a) => (
                  <div key={a._id} className="flex flex-wrap justify-between gap-2 text-xs p-3 rounded-xl bg-slate-50">
                    <span><strong>{a.admissionNumber}</strong> • {a.program}</span>
                    <span className="inline-flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">Paid: ₹{a.paidAmount}</span>
                      <span className="text-rose-600 font-bold">Due: ₹{a.dueAmount}</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
