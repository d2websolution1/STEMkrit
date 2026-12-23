export default function Logo({ light = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl flex items-center justify-center ${
          light
            ? 'bg-white/10 text-white border border-white/15'
            : 'bg-gradient-to-br from-[#4F35D6] to-[#7455F7] text-white shadow-soft'
        }`}
      >
        <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.1">
          <path d="M18 6L4 12.5L18 19L32 12.5L18 6Z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 15.5V23.5C9 25.8 13 28 18 28C23 28 27 25.8 27 23.5V15.5" strokeLinecap="round" />
          <path d="M30 14V23" strokeLinecap="round" />
          <circle cx="30" cy="24.5" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`font-extrabold tracking-tight text-lg ${light ? 'text-white' : 'text-[#16163B]'}`}>
          STEM<span className={light ? 'text-brand-300' : 'text-[#4F35D6]'}>krit</span>
        </div>
        <div className={`text-[10px] font-semibold tracking-wide ${light ? 'text-slate-300' : 'text-slate-500'}`}>
          STEAM Education Academy
        </div>
      </div>
    </div>
  );
}
