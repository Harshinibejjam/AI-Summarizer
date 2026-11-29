import { useState } from 'react';
import { CheckIcon, CopyIcon, DownloadIcon, InfoIcon, RefreshIcon, SparklesIcon } from './Icons.jsx';
import { copyToClipboard, downloadTxt, slugify, summaryToPlainText } from '../utils/exportUtils.js';

/**
 * Displays the structured result: summary, highlighted key points, takeaways,
 * plus Copy / Download TXT / Summarize Another actions.
 */
export default function ResultView({ result, onReset }) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(summaryToPlainText(result));
    setCopied(ok);
    setCopyFailed(!ok);
    setTimeout(() => {
      setCopied(false);
      setCopyFailed(false);
    }, 2200);
  };

  const handleDownload = () => downloadTxt(slugify(result.title), summaryToPlainText(result));

  return (
    <div className="space-y-6">
      {/* Header + actions */}
      <div className="card animate-fade-up p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-indigo-700">
              <SparklesIcon size={14} /> AI summary
            </span>
            <h2 className="mt-3 break-words text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
              {result.title}
            </h2>
            {result.sourceLabel && <p className="mt-1 text-sm text-slate-500">{result.sourceLabel}</p>}
          </div>
          {result.thumbnail && (
            <img src={result.thumbnail} alt="" className="hidden h-20 shrink-0 rounded-xl object-cover shadow-md sm:block" />
          )}
        </div>

        {result.notice && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-sky-50 p-3 text-sm text-sky-800">
            <InfoIcon size={18} className="mt-0.5 shrink-0" />
            <span>{result.notice}</span>
          </div>
        )}

        <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-slate-700">
          {result.summary.split(/\n{2,}/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </div>

      {/* Key points */}
      {result.keyPoints.length > 0 && (
        <div className="card animate-fade-up delay-1 p-6 sm:p-8">
          <h3 className="mb-5 text-lg font-bold text-slate-900">Key points</h3>
          <ol className="space-y-3">
            {result.keyPoints.map((point, i) => (
              <li key={i} className="flex gap-4 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
                <span className="gradient-brand grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span className="leading-relaxed text-slate-800">{point}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Takeaways */}
      {result.takeaways.length > 0 && (
        <div className="animate-fade-up delay-2 gradient-brand-soft rounded-3xl border border-indigo-200 p-6 sm:p-8">
          <h3 className="mb-5 text-lg font-bold text-slate-900">Main takeaways</h3>
          <ul className="space-y-3">
            {result.takeaways.map((t, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
                  <CheckIcon size={14} />
                </span>
                <span className="font-medium leading-relaxed text-slate-800">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions */}
      <div className="animate-fade-up delay-3 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
        >
          {copied ? <CheckIcon size={18} /> : <CopyIcon size={18} />}
          {copied ? 'Copied!' : copyFailed ? 'Copy failed' : 'Copy summary'}
        </button>
        <button
          onClick={handleDownload}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
        >
          <DownloadIcon size={18} /> Download .txt
        </button>
        <button
          onClick={onReset}
          className="gradient-brand inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-transform hover:scale-[1.02] active:scale-95 sm:ml-auto"
        >
          <RefreshIcon size={18} /> Summarize another
        </button>
      </div>
    </div>
  );
}
