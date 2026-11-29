import { useEffect, useRef, useState } from 'react';
import TabSwitcher from '../components/TabSwitcher.jsx';
import LengthSelector from '../components/LengthSelector.jsx';
import YouTubeInput from '../components/YouTubeInput.jsx';
import TextInput from '../components/TextInput.jsx';
import PdfUpload from '../components/PdfUpload.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import ConfigNotice from '../components/ConfigNotice.jsx';
import ResultView from '../components/ResultView.jsx';
import { SparklesIcon } from '../components/Icons.jsx';

import { isGeminiConfigured, summarizeContent, SummarizerError } from '../services/geminiService.js';
import { summarizeYouTube } from '../services/youtubeService.js';
import { extractPdfText } from '../services/pdfService.js';
import { clampText, validatePdfFile, validateText, validateYouTubeUrl } from '../utils/validators.js';

/**
 * Main workspace. Owns all input state so switching tabs does not lose what the user typed.
 * status: 'idle' | 'loading' | 'done'
 */
export default function SummarizerPage({ initialTab = 'youtube' }) {
  const [tab, setTab] = useState(initialTab);
  const [length, setLength] = useState('medium');

  const [ytUrl, setYtUrl] = useState('');
  const [text, setText] = useState('');
  const [pdfFile, setPdfFile] = useState(null);

  const [fieldError, setFieldError] = useState(null); // validation error under the active input
  const [error, setError] = useState(null); // processing/API error banner
  const [status, setStatus] = useState('idle');
  const [progress, setProgress] = useState('');
  const [result, setResult] = useState(null);

  const topRef = useRef(null);
  const requestId = useRef(0); // ignore results from superseded requests

  useEffect(() => setTab(initialTab), [initialTab]);

  const loading = status === 'loading';

  const changeTab = (id) => {
    setTab(id);
    setFieldError(null);
    setError(null);
  };

  const handlePdfSelect = (file) => {
    const problem = validatePdfFile(file);
    setFieldError(problem);
    setPdfFile(problem ? null : file);
    setError(null);
  };

  /** Validates the active tab's input; returns true when OK. */
  const validate = () => {
    const problem =
      tab === 'youtube' ? validateYouTubeUrl(ytUrl) : tab === 'text' ? validateText(text) : validatePdfFile(pdfFile);
    setFieldError(problem);
    return !problem;
  };

  const handleGenerate = async () => {
    setError(null);
    if (!validate()) return;

    const id = ++requestId.current;
    setStatus('loading');
    setProgress('Getting started…');

    try {
      let output;
      if (tab === 'youtube') {
        output = await summarizeYouTube(ytUrl, length, setProgress);
      } else if (tab === 'text') {
        const { text: clamped, truncated } = clampText(text);
        setProgress('Summarizing text with Gemini…');
        output = await summarizeContent(clamped, length, 'text');
        output.sourceLabel = 'Pasted text';
        output.notice = truncated ? 'Your text was very long, so only the first part was summarized.' : null;
      } else {
        const { text: pdfText, pages, totalPages } = await extractPdfText(pdfFile, setProgress);
        const { text: clamped, truncated } = clampText(pdfText);
        setProgress('Summarizing document with Gemini…');
        output = await summarizeContent(clamped, length, 'PDF document');
        output.sourceLabel = `PDF · ${pdfFile.name} (${pages} page${pages === 1 ? '' : 's'})`;
        output.notice =
          truncated || pages < totalPages
            ? 'This document was very long, so only the first part was summarized.'
            : null;
      }

      if (id !== requestId.current) return;
      setResult(output);
      setStatus('done');
      requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (err) {
      if (id !== requestId.current) return;
      setError(err instanceof SummarizerError ? err.message : 'Something went wrong. Please try again.');
      setStatus('idle');
    }
  };

  const handleReset = () => {
    requestId.current++;
    setResult(null);
    setStatus('idle');
    setError(null);
    setFieldError(null);
    if (tab === 'youtube') setYtUrl('');
    if (tab === 'text') setText('');
    if (tab === 'pdf') setPdfFile(null);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div ref={topRef} className="mx-auto max-w-3xl scroll-mt-20 px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Summarize <span className="text-gradient">anything</span>
        </h1>
        <p className="mt-2 text-slate-600">Choose a source, set the length, and let Gemini do the reading.</p>
      </div>

      {status === 'done' && result ? (
        <ResultView result={result} onReset={handleReset} />
      ) : (
        <div className="space-y-5">
          {!isGeminiConfigured() && <ConfigNotice />}

          <div className="card animate-fade-up p-5 sm:p-8">
            <TabSwitcher active={tab} onChange={changeTab} disabled={loading} />

            <div className="mt-6">
              {tab === 'youtube' && (
                <YouTubeInput
                  value={ytUrl}
                  onChange={(v) => {
                    setYtUrl(v);
                    setFieldError(null);
                  }}
                  error={fieldError}
                  disabled={loading}
                />
              )}
              {tab === 'text' && (
                <TextInput
                  value={text}
                  onChange={(v) => {
                    setText(v);
                    setFieldError(null);
                  }}
                  error={fieldError}
                  disabled={loading}
                />
              )}
              {tab === 'pdf' && (
                <PdfUpload
                  file={pdfFile}
                  onSelect={handlePdfSelect}
                  onClear={() => {
                    setPdfFile(null);
                    setFieldError(null);
                  }}
                  error={fieldError}
                  disabled={loading}
                />
              )}
            </div>

            <div className="mt-6">
              <LengthSelector value={length} onChange={setLength} disabled={loading} />
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="gradient-brand mt-7 flex w-full items-center justify-center gap-2 rounded-xl py-4 text-base font-bold text-white shadow-xl shadow-indigo-500/30 transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              <SparklesIcon size={20} />
              {loading ? 'Generating…' : 'Generate summary'}
            </button>
          </div>

          <ErrorBanner message={error} onDismiss={() => setError(null)} />
          {loading && <LoadingState message={progress} />}
        </div>
      )}
    </div>
  );
}
