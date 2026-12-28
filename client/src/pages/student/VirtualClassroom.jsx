import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Video, Send, Users, ExternalLink, Radio, ArrowLeft, PlayCircle } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';
import { useToast } from '../../context/ToastContext';

export default function VirtualClassroom() {
  const { classId } = useParams();
  const [cls, setCls] = useState(null);
  const [text, setText] = useState('');
  const { showToast } = useToast();

  const load = () => {
    api.get('/live-classes').then((r) => {
      const found = r.data.find((c) => c._id === classId);
      setCls(found || null);
    });
  };

  useEffect(() => {
    load();
  }, [classId]);

  useRealtime(load, ['live-classes']);

  const sendMsg = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await api.post(`/live-classes/${classId}/chat`, { text });
    setText('');
    load();
  };

  const joinMeet = async () => {
    await api.post(`/live-classes/${classId}/join`).catch(() => {});
    showToast('Attendance marked! Opening live video room...');
    window.open(cls.meetLink, '_blank', 'noopener,noreferrer');
    load();
  };

  if (!cls) return <div className="p-10 text-slate-500">Loading virtual classroom...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/student/live-classes" className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#4F35D6]">{cls.category}</span>
              {cls.status === 'live' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-extrabold">
                  <Radio className="w-3 h-3 animate-pulse" /> LIVE
                </span>
              )}
            </div>
            <h1 className="text-xl font-extrabold text-[#16163B]">{cls.title}</h1>
          </div>
        </div>
        <button
          onClick={joinMeet}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-lg"
        >
          <Video className="w-4 h-4" /> Open Google Meet / Video Room <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Ref 10 E-Schoolify 3-Column Live Virtual Classroom */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Participants */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-5 shadow-card border border-slate-100 space-y-3">
          <div className="font-extrabold text-sm text-[#16163B] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#4F35D6]" /> Participants ({cls.attendees?.length || 0})
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {cls.attendees?.length ? (
              cls.attendees.map((a, idx) => (
                <div key={a._id || idx} className="p-2.5 rounded-xl bg-slate-50 flex items-center gap-2.5 text-xs">
                  <div className="w-8 h-8 rounded-full bg-brand-100 text-[#4F35D6] font-extrabold flex items-center justify-center shrink-0">
                    {(a.name || 'S').charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-[#16163B] truncate">{a.name || 'Student'}</div>
                    <div className="text-[10px] text-slate-400">{a.center || 'Online'}</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-xs text-slate-400 py-4 text-center">Be the first to join!</div>
            )}
          </div>
        </div>

        {/* Center Stage / Recording / Objectives */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-gradient-to-br from-[#16163B] to-[#372596] rounded-3xl p-8 text-white text-center space-y-4 shadow-xl">
            <div className="w-16 h-16 rounded-2xl bg-white/15 mx-auto flex items-center justify-center">
              <Video className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl font-extrabold">{cls.instructorName}</h2>
            <p className="text-xs text-brand-100">{cls.description}</p>
            <button
              onClick={joinMeet}
              className="px-6 py-3 rounded-xl bg-white text-[#4F35D6] text-xs font-extrabold hover:bg-brand-50 transition"
            >
              Launch Live Classroom Now
            </button>
          </div>

          {cls.recordingUrl && (
            <div className="bg-white rounded-2xl p-4 shadow-card border border-slate-100 space-y-2">
              <div className="font-bold text-xs text-[#16163B] flex items-center gap-1.5">
                <PlayCircle className="w-4 h-4 text-[#4F35D6]" /> Class Recording
              </div>
              <video src={cls.recordingUrl} controls className="w-full rounded-xl" />
            </div>
          )}
        </div>

        {/* Live Discussion Chat */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-5 shadow-card border border-slate-100 flex flex-col h-[460px]">
          <div className="font-extrabold text-sm text-[#16163B] pb-3 border-b border-slate-100">
            Live Class Discussion
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
            {cls.chatMessages?.length ? (
              cls.chatMessages.map((m, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-slate-50 space-y-0.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-extrabold text-[#4F35D6]">{m.userName} ({m.userRole})</span>
                    <span className="text-slate-400">{new Date(m.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="text-xs text-[#16163B]">{m.text}</div>
                </div>
              ))
            ) : (
              <div className="text-xs text-slate-400 text-center py-8">Ask your mentor a question here!</div>
            )}
          </div>
          <form onSubmit={sendMsg} className="pt-3 border-t border-slate-100 flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type your question..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
            />
            <button className="px-3.5 py-2 rounded-xl bg-[#4F35D6] text-white">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
