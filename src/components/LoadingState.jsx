/** Animated loading panel: spinning gradient orb, live status message and skeleton lines. */
export default function LoadingState({ message }) {
  return (
    <div className="card animate-fade-up flex flex-col items-center px-6 py-14 text-center" role="status" aria-live="polite">
      <div className="relative mb-8 grid h-24 w-24 place-items-center">
        <span className="animate-pulse-ring absolute inset-0 rounded-full bg-indigo-400/40" />
        <span className="animate-pulse-ring absolute inset-0 rounded-full bg-fuchsia-400/30" style={{ animationDelay: '0.9s' }} />
        <span className="animate-orbit gradient-brand absolute inset-2 rounded-full p-[3px]">
          <span className="block h-full w-full rounded-full bg-white" />
        </span>
        <span className="relative text-2xl">✨</span>
      </div>
      <h3 className="text-xl font-bold text-slate-900">Generating your summary</h3>
      <p className="mt-2 min-h-6 text-slate-600">{message || 'Working on it…'}</p>

      <div className="mt-8 w-full max-w-md space-y-3">
        <div className="skeleton h-3.5 w-full" />
        <div className="skeleton h-3.5 w-11/12" />
        <div className="skeleton h-3.5 w-4/5" />
      </div>
    </div>
  );
}
