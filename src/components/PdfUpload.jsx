import { useRef, useState } from 'react';
import { CloseIcon, PdfIcon, UploadIcon } from './Icons.jsx';
import { MAX_PDF_MB } from '../utils/constants.js';

/** Drag-and-drop + click-to-browse PDF picker. Validation is done by the parent via `onSelect`. */
export default function PdfUpload({ file, onSelect, onClear, error, disabled }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    if (files && files[0]) onSelect(files[0]);
  };

  return (
    <div>
      <span className="mb-2 block text-sm font-semibold text-slate-700">PDF document</span>

      {!file ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (!disabled) handleFiles(e.dataTransfer.files);
          }}
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          role="button"
          tabIndex={0}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100 ${
            dragging
              ? 'border-indigo-500 bg-indigo-50'
              : error
              ? 'border-red-300 bg-red-50/40'
              : 'border-indigo-200 bg-indigo-50/30 hover:border-indigo-400 hover:bg-indigo-50/60'
          }`}
        >
          <span className="gradient-brand mb-4 grid h-14 w-14 place-items-center rounded-2xl text-white shadow-lg shadow-indigo-500/30">
            <UploadIcon size={26} />
          </span>
          <p className="font-semibold text-slate-800">Drop your PDF here or click to browse</p>
          <p className="mt-1 text-sm text-slate-500">PDF only · up to {MAX_PDF_MB} MB · text-based (not scanned)</p>
        </div>
      ) : (
        <div className="animate-fade-up flex items-center gap-4 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-red-50 text-red-500">
            <PdfIcon size={24} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-slate-800">{file.name}</p>
            <p className="text-sm text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
          <button
            type="button"
            onClick={onClear}
            disabled={disabled}
            aria-label="Remove file"
            className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-white hover:text-slate-800 disabled:opacity-50"
          >
            <CloseIcon size={18} />
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = ''; // allow re-selecting the same file
        }}
      />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
