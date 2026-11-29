import FeatureCard from '../components/FeatureCard.jsx';
import { ArrowRightIcon, PdfIcon, SparklesIcon, TextIcon, YouTubeIcon } from '../components/Icons.jsx';

const FEATURES = [
  {
    id: 'youtube',
    icon: YouTubeIcon,
    title: 'YouTube videos',
    description: 'Paste a link and get the core ideas of a long video in seconds, without watching all of it.',
    accent: 'bg-red-500 shadow-red-500/30',
  },
  {
    id: 'text',
    icon: TextIcon,
    title: 'Plain text',
    description: 'Drop in articles, reports or notes and pick Short, Medium or Detailed output.',
    accent: 'bg-indigo-500 shadow-indigo-500/30',
  },
  {
    id: 'pdf',
    icon: PdfIcon,
    title: 'PDF documents',
    description: 'Upload a PDF and get a structured summary. Text is extracted privately in your browser.',
    accent: 'bg-fuchsia-500 shadow-fuchsia-500/30',
  },
];

const STEPS = [
  ['1', 'Choose a source', 'YouTube link, pasted text or a PDF upload.'],
  ['2', 'Pick a length', 'Short, Medium or Detailed.'],
  ['3', 'Get insights', 'Summary, key points and takeaways, ready to copy or download.'],
];

/** Landing page. `onStart(tabId)` opens the summarizer on a specific tab. */
export default function HomePage({ onStart }) {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="animate-float pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />
        <div
          className="animate-float pointer-events-none absolute -right-24 top-32 h-80 w-80 rounded-full bg-fuchsia-400/20 blur-3xl"
          style={{ animationDelay: '3s' }}
        />

        <div className="relative mx-auto max-w-4xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24">
          <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/80 px-4 py-1.5 text-sm font-semibold text-indigo-700 shadow-sm">
            <SparklesIcon size={16} /> Powered by Google Gemini
          </span>

          <h1 className="animate-fade-up delay-1 mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-6xl">
            Understand More.
            <br />
            <span className="text-gradient">Read Less.</span>
          </h1>

          <p className="animate-fade-up delay-2 mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
            Briefly turns YouTube videos, long articles and PDF documents into clear summaries with key points and
            takeaways, so you can get to what matters faster.
          </p>

          <div className="animate-fade-up delay-3 mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              onClick={() => onStart('youtube')}
              className="gradient-brand inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold text-white shadow-xl shadow-indigo-500/30 transition-transform hover:scale-[1.04] active:scale-95"
            >
              Start summarizing <ArrowRightIcon size={18} />
            </button>
            <a
              href="#features"
              className="rounded-full border border-indigo-200 bg-white px-7 py-3.5 font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
            >
              See what it can do
            </a>
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-20 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {FEATURES.map((f, i) => (
            <FeatureCard
              key={f.id}
              icon={f.icon}
              title={f.title}
              description={f.description}
              accent={f.accent}
              delay={`delay-${i + 1}`}
              onClick={() => onStart(f.id)}
            />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <h2 className="mb-10 text-center text-3xl font-extrabold tracking-tight text-slate-900">How it works</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {STEPS.map(([n, title, text]) => (
            <div key={n} className="text-center">
              <span className="gradient-brand mx-auto grid h-12 w-12 place-items-center rounded-2xl text-lg font-extrabold text-white shadow-lg shadow-indigo-500/30">
                {n}
              </span>
              <h3 className="mt-4 font-bold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-indigo-100 bg-white/60 py-8 text-center text-sm text-slate-500">
        <p>Briefly · Frontend-only demo built with React, Vite, Tailwind CSS and Gemini.</p>
        <p className="mx-auto mt-1 max-w-xl px-4">
          Your API key lives in the browser bundle, so use this for local or demo purposes, not as a public production
          app.
        </p>
      </footer>
    </div>
  );
}
