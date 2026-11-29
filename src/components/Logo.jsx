// Brand mark: gradient rounded square + wordmark.
export default function Logo({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
      aria-label="Briefly home"
    >
      <span className="gradient-brand grid h-9 w-9 place-items-center rounded-xl shadow-lg shadow-indigo-500/30">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round">
          <path d="M5 7h14M5 12h9M5 17h5" />
        </svg>
      </span>
      <span className="text-xl font-extrabold tracking-tight text-slate-900">
        Brief<span className="text-gradient">ly</span>
      </span>
    </button>
  );
}
