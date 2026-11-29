import {
  MAX_PDF_BYTES,
  MAX_PDF_MB,
  MAX_TEXT_CHARS,
  MIN_TEXT_CHARS,
} from './constants.js';

const YT_ID = /^[A-Za-z0-9_-]{11}$/;

/**
 * Extracts the 11-character video ID from the common YouTube URL shapes:
 *  - https://www.youtube.com/watch?v=ID
 *  - https://youtu.be/ID
 *  - https://www.youtube.com/shorts/ID | /embed/ID | /live/ID | /v/ID
 *  - m.youtube.com / music.youtube.com / youtube-nocookie.com
 * Returns null if the input is not a valid YouTube video URL.
 */
export function parseYouTubeId(input) {
  if (!input || typeof input !== 'string') return null;
  let raw = input.trim();
  if (!raw) return null;
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;

  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '');
  const allowed = ['youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'youtu.be'];
  if (!allowed.includes(host)) return null;

  let id = null;
  if (host === 'youtu.be') {
    id = url.pathname.split('/')[1];
  } else if (url.pathname === '/watch') {
    id = url.searchParams.get('v');
  } else {
    const match = url.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/?#]+)/);
    id = match ? match[1] : null;
  }
  return id && YT_ID.test(id) ? id : null;
}

/** Returns an error message string, or null when the URL is valid. */
export function validateYouTubeUrl(input) {
  if (!input.trim()) return 'Please paste a YouTube video link.';
  if (!parseYouTubeId(input)) {
    return 'That does not look like a valid YouTube video link (e.g. https://www.youtube.com/watch?v=...).';
  }
  return null;
}

/** Returns an error message string, or null when the text is acceptable. */
export function validateText(text) {
  const trimmed = text.trim();
  if (!trimmed) return 'Please paste or type some text to summarize.';
  if (trimmed.length < MIN_TEXT_CHARS) {
    return `Text is too short to summarize meaningfully (minimum ${MIN_TEXT_CHARS} characters, you have ${trimmed.length}).`;
  }
  return null;
}

/** Truncates oversized input and reports whether it did so. */
export function clampText(text) {
  const trimmed = text.trim();
  if (trimmed.length <= MAX_TEXT_CHARS) return { text: trimmed, truncated: false };
  return { text: trimmed.slice(0, MAX_TEXT_CHARS), truncated: true };
}

/** Returns an error message string, or null when the PDF file is acceptable. */
export function validatePdfFile(file) {
  if (!file) return 'Please choose a PDF file to upload.';
  const looksLikePdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!looksLikePdf) return 'Unsupported file type. Please upload a .pdf file.';
  if (file.size === 0) return 'This file is empty.';
  if (file.size > MAX_PDF_BYTES) {
    return `File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). The limit is ${MAX_PDF_MB} MB.`;
  }
  return null;
}
