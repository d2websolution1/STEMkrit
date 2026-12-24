export default function Logo({ light = false, size = 'md' }) {
  const heightClass = size === 'sm' ? 'h-9' : 'h-11';

  return (
    <div
      className={`inline-flex items-center select-none ${
        light ? 'bg-white px-3 py-1.5 rounded-xl shadow-sm' : ''
      }`}
    >
      <img
        src="/stemkrit-logo.png"
        alt="STEMkrit — STEAM Education Academy"
        className={`${heightClass} w-auto object-contain`}
      />
    </div>
  );
}
