import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ShieldCheck, Search, XCircle, Award, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../api/axios';

export default function VerifyCertificate() {
  const { certId } = useParams();
  const [input, setInput] = useState(certId || '');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const verify = async (idToCheck) => {
    const clean = (idToCheck || input).trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.get(`/public/verify/${encodeURIComponent(clean)}`);
      setResult(data.certificate);
    } catch (err) {
      setError(err.response?.data?.message || 'Certificate not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (certId) verify(certId);
  }, [certId]);

  return (
    <div className="py-16 hero-gradient min-h-[75vh]">
      <div className="max-w-2xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-white shadow-lg flex items-center justify-center mx-auto text-[#4F35D6]">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#16163B]">Verify STEMkrit Certificate</h1>
          <p className="text-sm text-slate-600">
            Enter a Certificate ID (e.g. <code className="font-bold text-[#4F35D6]">CERT-STM-202601</code>) to verify authenticity in real time against MongoDB Atlas.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            verify(input);
          }}
          className="flex gap-2 bg-white p-2 rounded-2xl shadow-xl border border-slate-100"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter Certificate ID (CERT-STM-...)"
              className="w-full pl-10 pr-4 py-3 rounded-xl text-sm font-semibold focus:outline-none"
            />
          </div>
          <button
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white text-sm font-bold transition disabled:opacity-60"
          >
            {loading ? 'Checking...' : 'Verify'}
          </button>
        </form>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-2"
          >
            <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <div className="font-bold text-rose-700">{error}</div>
          </motion.div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-8 border-2 border-emerald-200 shadow-2xl space-y-5 text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-extrabold">
              <ShieldCheck className="w-4 h-4" /> VERIFIED AUTHENTIC CREDENTIAL
            </div>
            <Award className="w-14 h-14 text-[#4F35D6] mx-auto" />
            <div>
              <div className="text-xs text-slate-500">Awarded To</div>
              <div className="text-2xl font-extrabold text-[#16163B] mt-0.5">{result.studentName}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Course Completed</div>
              <div className="text-lg font-extrabold text-[#4F35D6] mt-0.5">{result.courseTitle}</div>
            </div>
            <div className="flex flex-wrap justify-center gap-6 pt-3 border-t border-slate-100 text-xs font-semibold text-slate-600">
              <span>Grade: <strong className="text-emerald-600">{result.grade}</strong></span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#4F35D6]" />
                Issued: {new Date(result.issuedAt).toLocaleDateString()}
              </span>
              <span className="font-mono text-[#4F35D6]">{result.certificateId}</span>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
