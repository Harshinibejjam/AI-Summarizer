// Browser-side PDF text extraction using Mozilla's PDF.js (pdfjs-dist). No server involved.

import * as pdfjsLib from 'pdfjs-dist';
// Vite's `?url` suffix gives us the built URL of the worker file so PDF.js can run parsing
// in a Web Worker (keeps the UI responsive on large files).
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { SummarizerError } from './geminiService.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

const MAX_PAGES = 300;

/**
 * Reads every page of the PDF and returns the concatenated text.
 * @param {File} file
 * @param {(msg: string) => void} onProgress  receives "Reading page X of Y…"
 * @returns {Promise<{ text: string, pages: number }>}
 */
export async function extractPdfText(file, onProgress = () => {}) {
  let pdf;
  try {
    const data = new Uint8Array(await file.arrayBuffer());
    pdf = await pdfjsLib.getDocument({ data }).promise;
  } catch (err) {
    if (err?.name === 'PasswordException') {
      throw new SummarizerError('This PDF is password-protected. Remove the password and try again.', 'PDF_ENCRYPTED');
    }
    throw new SummarizerError(
      'Could not read this PDF. The file may be corrupted or not a real PDF.',
      'PDF_INVALID'
    );
  }

  const pageCount = Math.min(pdf.numPages, MAX_PAGES);
  const pages = [];
  for (let i = 1; i <= pageCount; i++) {
    onProgress(`Reading page ${i} of ${pageCount}…`);
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    // Each item is a text fragment; hasEOL marks line ends.
    const pageText = content.items
      .map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : ''))
      .join('')
      .replace(/[ \t]+/g, ' ')
      .trim();
    if (pageText) pages.push(pageText);
  }

  const text = pages.join('\n\n').trim();
  if (text.length < 50) {
    throw new SummarizerError(
      'No readable text found. This PDF looks like a scan or image-only document, and OCR is not supported.',
      'PDF_NO_TEXT'
    );
  }
  return { text, pages: pageCount, totalPages: pdf.numPages };
}
