import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, CheckCircle2, Users, MapPin, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function Labs() {
  const [labs, setLabs] = useState([]);

  const load = () => api.get('/labs').then((r) => setLabs(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['labs']);

  return (
    <div className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-50 text-[#4F35D6] text-xs font-bold">
            Experience • Experiment • Excel
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#16163B]">
            Our ATL, ICT &amp; STEAM Labs
          </h1>
          <p className="text-slate-600 text-sm">
            World-class innovation infrastructure across all 4 STEMkrit centers for robotics, AI, 3D printing, and digital learning.
          </p>
        </div>

        <div className="space-y-8">
          {labs.map((lab) => (
            <div
              key={lab._id}
              className="bg-white rounded-3xl overflow-hidden shadow-card border border-slate-100 grid lg:grid-cols-12"
            >
              <div className="lg:col-span-5 h-64 lg:h-auto">
                <img src={lab.image} alt={lab.name} className="w-full h-full object-cover" />
              </div>
              <div className="lg:col-span-7 p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-[#4F35D6] uppercase">{lab.type} Innovation Center</span>
                    <h2 className="text-2xl font-extrabold text-[#16163B]">
                      {lab.name} <span className="text-base font-semibold text-slate-500">({lab.subtitle})</span>
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 text-xs font-bold text-slate-700">
                    <Users className="w-3.5 h-3.5 text-[#4F35D6]" /> Capacity: {lab.capacity} Students
                  </span>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{lab.description}</p>

                <div>
                  <div className="text-xs font-bold uppercase text-slate-400 mb-2 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-[#4F35D6]" /> Key Equipment &amp; Tools
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {lab.equipment?.map((eq) => (
                      <div key={eq} className="flex items-center gap-2 text-xs font-semibold text-[#16163B]">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> {eq}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="w-4 h-4 text-rose-500" />
                    Available at: <strong className="text-[#16163B]">{lab.centers?.join(', ')}</strong>
                  </div>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F35D6] text-white text-xs font-bold hover:bg-[#4128B8]"
                  >
                    Book Lab Visit <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
