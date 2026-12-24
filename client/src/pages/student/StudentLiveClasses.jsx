import { useEffect, useState } from 'react';
import { Video, Calendar, Clock, ExternalLink, Radio } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function StudentLiveClasses() {
  const [classes, setClasses] = useState([]);

  const load = () => api.get('/live-classes').then((r) => setClasses(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['live-classes']);

  const joinClass = async (cls) => {
    try {
      const { data } = await api.post(`/live-classes/${cls._id}/join`);
      window.open(data.meetLink || cls.meetLink, '_blank', 'noopener,noreferrer');
      load();
    } catch {
      window.open(cls.meetLink, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#16163B]">My Google Meet Live Classes</h1>
        <p className="text-xs text-slate-500">Join live sessions with mentors — attendance is recorded automatically</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {classes.map((cls) => (
          <div key={cls._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-lg bg-brand-50 text-[#4F35D6] text-[11px] font-bold">
                  {cls.category}
                </span>
                {cls.status === 'live' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-[10px] font-extrabold">
                    <Radio className="w-3 h-3 animate-pulse" /> LIVE NOW
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-slate-500 capitalize">{cls.status}</span>
                )}
              </div>
              <h2 className="font-bold text-sm text-[#16163B]">{cls.title}</h2>
              <p className="text-xs text-slate-500">{cls.description}</p>
              <div className="text-xs text-slate-600 space-y-1 pt-1">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#4F35D6]" />
                  {new Date(cls.scheduledAt).toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#4F35D6]" />
                  {cls.durationMinutes} mins • {cls.instructorName}
                </div>
              </div>
            </div>

            <button
              onClick={() => joinClass(cls)}
              className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
                cls.status === 'live'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-[#4F35D6] hover:bg-[#4128B8] text-white'
              }`}
            >
              <Video className="w-4 h-4" /> Join Google Meet <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
