import { parseYouTubeId } from '../utils/validators.js';
import { YouTubeIcon } from './Icons.jsx';

/** URL field with live thumbnail preview once the link parses as a valid video. */
export default function YouTubeInput({ value, onChange, error, disabled }) {
  const videoId = parseYouTubeId(value);

  return (
    <div>
      <label htmlFor="yt-url" className="mb-2 block text-sm font-semibold text-slate-700">
        YouTube video link
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-red-500">
          <YouTubeIcon size={20} />
        </span>
        <input
          id="yt-url"
          type="url"
          inputMode="url"
          autoComplete="off"
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          aria-invalid={Boolean(error)}
          className={`w-full rounded-xl border bg-white py-3.5 pl-12 pr-4 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 disabled:opacity-60 ${
            error
              ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
              : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'
          }`}
        />
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      {videoId && !error && (
        <div className="animate-fade-up mt-4 flex items-center gap-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
          <img
            src={`https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`}
            alt="Video thumbnail"
            className="h-16 w-28 shrink-0 rounded-lg object-cover"
            loading="lazy"
          />
          <p className="text-sm text-slate-600">
            Video detected. We will fetch its transcript, or let Gemini analyze the video if none is available.
          </p>
        </div>
      )}
    </div>
  );
}
