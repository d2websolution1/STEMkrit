import { useEffect, useState } from 'react';
import { Video, Calendar, Clock, Users, ExternalLink, Radio } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useRealtime } from '../../hooks/useRealtime';

export default function LiveClasses() {
  const [classes, setClasses] = useState([]);
  const [filter, setFilter] = useState('All');
  const { user } = useAuth();

  const load = () => {
    const q = filter !== 'All' ? `?status=${filter}` : '';
    api.get(`/live-classes${q}`).then((r) => setClasses(r.data));
  };

  useEffect(() => {
    load();
  }, [filter]);

  useRealtime(load, ['live-classes']);

  const handleJoin = async (cls) => {
    if (user) {
      try {
        await api.post(`/live-classes/${cls._id}/join`);
      } catch {
        // still open meet link
      }
    }
    window.open(cls.meetLink, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="store-banner-gradient rounded-3xl p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-lg">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold mb-3">
              <Video className="w-3.5 h-3.5" /> Interactive Google Meet Sessions
            </span>
            <h1 className="text-3xl font-extrabold">GMeet Online Live Classes</h1>
            <p className="text-sm text-brand-100 mt-1">
              Join live instructor-led coding, robotics, and AI classes via Google Meet
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['All', 'live', 'scheduled', 'completed'].map((st) => (
              <button
                key={st}
                onClick={() => setFilter(st)}
                className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition ${
                  filter === st ? 'bg-white text-[#4F35D6]' : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {classes.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-slate-500 shadow-card">
            No Google Meet sessions found for this filter.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((cls) => (
              <div
                key={cls._id}
                className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-lg bg-brand-50 text-[#4F35D6] text-[11px] font-bold">
                      {cls.category}
                    </span>
                    {cls.status === 'live' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-[11px] font-extrabold">
                        <Radio className="w-3.5 h-3.5 animate-pulse" /> LIVE NOW
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold capitalize">
                        {cls.status}
                      </span>
                    )}
                  </div>

                  <h2 className="font-extrabold text-base text-[#16163B]">{cls.title}</h2>
                  <p className="text-xs text-slate-500 line-clamp-2">{cls.description}</p>

                  <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#4F35D6]" />
                      {new Date(cls.scheduledAt).toLocaleString()}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#4F35D6]" />
                      {cls.durationMinutes} mins • Mentor: <strong>{cls.instructorName}</strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-[#4F35D6]" />
                      {cls.batchName} • {cls.attendees?.length || 0} Joined
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleJoin(cls)}
                  className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
                    cls.status === 'live'
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg'
                      : 'bg-[#4F35D6] hover:bg-[#4128B8] text-white'
                  }`}
                >
                  <Video className="w-4 h-4" />
                  Join Google Meet <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
