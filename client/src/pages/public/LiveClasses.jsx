import { useEffect, useState } from 'react';
import { Video, Calendar, Clock, Users, ExternalLink, Radio, Copy } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useRealtime } from '../../hooks/useRealtime';
import { useToast } from '../../context/ToastContext';

export default function LiveClasses() {
  const [classes, setClasses] = useState([]);
  const [filter, setFilter] = useState('All');
  const { user } = useAuth();
  const { showToast } = useToast();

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
        showToast('Attendance recorded! Opening live meeting...');
      } catch {
        // still open meet link
      }
    }
    window.open(cls.meetLink, '_blank', 'noopener,noreferrer');
  };

  const copyLink = async (link) => {
    try {
      await navigator.clipboard.writeText(link);
      showToast('Meeting link copied!');
    } catch {
      showToast(link, 'info');
    }
  };

  return (
    <div className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="store-banner-gradient rounded-3xl p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-lg">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold mb-3">
              <Video className="w-3.5 h-3.5" /> Live Google Meet &amp; Instant Video Rooms
            </span>
            <h1 className="text-3xl font-extrabold">GMeet Online Live Classes</h1>
            <p className="text-sm text-brand-100 mt-1">
              Join live instructor-led coding, robotics, and AI classes using the shared meeting link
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
            No live sessions found for this filter.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((cls) => (
              <div
                key={cls._id}
                className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 card-pro flex flex-col justify-between space-y-4"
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
                  <div className="text-[10px] font-mono text-slate-400 truncate">{cls.meetLink}</div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleJoin(cls)}
                    className={`flex-1 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
                      cls.status === 'live'
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg'
                        : 'bg-[#4F35D6] hover:bg-[#4128B8] text-white'
                    }`}
                  >
                    <Video className="w-4 h-4" />
                    Join Meeting <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => copyLink(cls.meetLink)}
                    className="px-3.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                    title="Copy meeting link"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
