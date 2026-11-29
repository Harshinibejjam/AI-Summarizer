import { KeyIcon } from './Icons.jsx';

/** Shown on the summarizer page when no Gemini key is configured. */
export default function ConfigNotice() {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
      <div className="flex items-start gap-3">
        <KeyIcon className="mt-0.5 shrink-0" />
        <div className="text-sm leading-relaxed">
          <p className="font-bold">Gemini API key not configured</p>
          <p className="mt-1">
            Open the <code className="rounded bg-amber-100 px-1">.env</code> file, set{' '}
            <code className="rounded bg-amber-100 px-1">VITE_GEMINI_API_KEY</code> to a key from Google AI Studio, then
            restart <code className="rounded bg-amber-100 px-1">npm run dev</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
