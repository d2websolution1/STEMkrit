import { Link } from 'react-router-dom';
import { Award, Cpu, Users, Target, ArrowRight } from 'lucide-react';

export default function About() {
  return (
    <div className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-card border border-slate-100 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="inline-block px-3.5 py-1 rounded-full bg-brand-50 text-[#4F35D6] text-xs font-bold">
              About STEMkrit Academy
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#16163B]">
              Shaping Future Innovators Through Hands-On STEAM Education
            </h1>
            <p className="text-slate-600 leading-relaxed">
              STEMkrit is a premier STEAM (Science, Technology, Engineering, Arts &amp; Mathematics) Education Academy operating across 4 regional centers—Noida, Gurugram, Delhi, and Lucknow—alongside a nationwide digital LMS.
            </p>
            <p className="text-slate-600 leading-relaxed">
              Our curriculum blends Tutor LMS-style structured video lectures with physical ATL (Atal Tinkering Labs), ICT Digital Learning Labs, and STEAM prototyping studios.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#4F35D6] text-white text-sm font-bold"
              >
                Explore Courses <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 text-[#16163B] text-sm font-bold"
              >
                Book a Lab Tour
              </Link>
            </div>
          </div>
          <img
            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80"
            alt="Students collaborating at STEMkrit"
            className="rounded-2xl w-full h-80 object-cover shadow-lg"
          />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Target, title: 'Our Mission', desc: 'Make practical AI, Robotics & Coding accessible to every student.' },
            { icon: Cpu, title: 'ATL & ICT Labs', desc: 'Industry-grade 3D printers, IoT kits & high-spec workstations.' },
            { icon: Users, title: 'Expert Mentors', desc: 'Learn from IIT/NIT alumni and industry practitioners.' },
            { icon: Award, title: 'Verified Certificates', desc: 'Earn recognized credentials upon completing projects.' },
          ].map((item) => (
            <div key={item.title} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-[#4F35D6] flex items-center justify-center">
                <item.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-[#16163B]">{item.title}</h3>
              <p className="text-sm text-slate-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
