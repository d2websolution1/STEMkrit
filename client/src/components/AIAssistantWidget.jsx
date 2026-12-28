import { useState } from 'react';
import { Bot, Send, X, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../api/axios';

export default function AIAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Hi! I am STEMkrit AI Assistant 🤖 Ask me about courses, Google Meet classes, test series, fees, admissions, centers, or certificate verification!',
    },
  ]);

  const ask = async (prompt) => {
    const q = (prompt ?? input).trim();
    if (!q || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/lms/ai-assistant', { message: q });
      setMessages((prev) => [...prev, { role: 'bot', text: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'bot', text: 'Sorry, I could not reach the assistant right now.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 left-5 z-50 no-print">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            className="mb-3 w-[340px] sm:w-[370px] bg-white rounded-3xl shadow-2xl border border-brand-100 overflow-hidden flex flex-col max-h-[500px]"
          >
            <div className="bg-gradient-to-r from-[#4F35D6] to-[#7C3AED] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-extrabold text-sm">STEMkrit AI Assistant</div>
                  <div className="text-[10px] text-brand-100">Powered by Live Academy DB</div>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-white/15">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F6F7FB]">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs whitespace-pre-line leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#4F35D6] text-white rounded-br-sm'
                        : 'bg-white text-[#16163B] border border-slate-100 shadow-sm rounded-bl-sm'
                    }`}
                  >
                    {m.text.replace(/\*\*/g, '')}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="text-[11px] text-slate-400 font-semibold px-2">Thinking...</div>
              )}
            </div>

            <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto no-scrollbar">
              {['Robotics courses', 'Live classes', 'Fee & admission', 'Verify cert'].map((chip) => (
                <button
                  key={chip}
                  onClick={() => ask(chip)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-brand-50 text-[#4F35D6] text-[10px] font-bold hover:bg-brand-100"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask();
              }}
              className="p-3 bg-white border-t border-slate-100 flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about STEMkrit..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
              />
              <button className="px-3.5 py-2 rounded-xl bg-[#4F35D6] text-white hover:bg-[#4128B8]">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen((o) => !o)}
        className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#4F35D6] to-[#7C3AED] text-white shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition"
        title="STEMkrit AI Assistant"
      >
        {open ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
      </button>
    </div>
  );
}
