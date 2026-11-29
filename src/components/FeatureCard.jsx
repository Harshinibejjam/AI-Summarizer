import { ArrowRightIcon } from './Icons.jsx';

/** Home-page card promoting one summarization mode. Clicking it opens that tab. */
export default function FeatureCard({ icon: Icon, title, description, accent, delay = '', onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`card card-hover animate-fade-up ${delay} group flex flex-col items-start p-7 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400`}
    >
      <span className={`mb-5 grid h-14 w-14 place-items-center rounded-2xl text-white shadow-lg ${accent}`}>
        <Icon size={26} />
      </span>
      <h3 className="text-xl font-bold text-slate-900">{title}</h3>
      <p className="mt-2 flex-1 text-[15px] leading-relaxed text-slate-600">{description}</p>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
        Get started
        <ArrowRightIcon size={16} className="transition-transform group-hover:translate-x-1" />
      </span>
    </button>
  );
}
