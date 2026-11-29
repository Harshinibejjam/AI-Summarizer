import { MAX_TEXT_CHARS } from '../utils/constants.js';

/** Large textarea with a live character/word counter. */
export default function TextInput({ value, onChange, error, disabled }) {
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const over = value.length > MAX_TEXT_CHARS;

  return (
    <div>
      <label htmlFor="text-in" className="mb-2 block text-sm font-semibold text-slate-700">
        Paste your text
      </label>
      <textarea
        id="text-in"
        rows={12}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste an article, essay, report, transcript, or any long content here…"
        aria-invalid={Boolean(error)}
        className={`w-full resize-y rounded-xl border bg-white p-4 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 disabled:opacity-60 ${
          error
            ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
            : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'
        }`}
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          {words.toLocaleString()} words · {value.length.toLocaleString()} characters
        </span>
        {over && (
          <span className="font-medium text-amber-600">
            Over {MAX_TEXT_CHARS.toLocaleString()} characters: only the first part will be summarized.
          </span>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
