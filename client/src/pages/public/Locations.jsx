import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Users } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function Locations() {
  const [locations, setLocations] = useState([]);

  const load = () => api.get('/locations').then((r) => setLocations(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['locations']);

  return (
    <div className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-50 text-[#4F35D6] text-xs font-bold">
            4 Academy Centers
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#16163B]">Our Learning Centers</h1>
          <p className="text-sm text-slate-600">
            Visit any of our 4 regional STEAM Education Academy campuses across Noida, Gurugram, Delhi, and Lucknow.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-7">
          {locations.map((loc) => (
            <div key={loc._id} className="bg-white rounded-3xl overflow-hidden shadow-card border border-slate-100">
              <div className="h-52 relative">
                <img src={loc.image} alt={loc.city} className="w-full h-full object-cover" />
                <div className="absolute bottom-3 left-3 px-3.5 py-1.5 rounded-xl bg-white/95 font-extrabold text-sm text-[#16163B] flex items-center gap-1.5 shadow">
                  <MapPin className="w-4 h-4 text-rose-500" /> {loc.city} ({loc.state})
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-2 text-sm text-slate-600">
                  <p className="font-semibold text-[#16163B]">{loc.address}</p>
                  <div className="flex items-center gap-2 text-xs">
                    <Phone className="w-4 h-4 text-[#4F35D6]" /> {loc.phone}
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Mail className="w-4 h-4 text-[#4F35D6]" /> {loc.email}
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Clock className="w-4 h-4 text-[#4F35D6]" /> {loc.timings}
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Users className="w-4 h-4 text-[#4F35D6]" /> {loc.studentsCount?.toLocaleString('en-IN')}+ Enrolled Students • Head: {loc.centerHead}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  {loc.labsAvailable?.map((lab) => (
                    <span key={lab} className="px-3 py-1 rounded-lg bg-brand-50 text-[#4F35D6] text-xs font-bold">
                      {lab}
                    </span>
                  ))}
                  <Link
                    to="/contact"
                    className="ml-auto px-4 py-1.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
                  >
                    Enquire Now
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
