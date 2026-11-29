// YouTube handling.
//
// WHY THIS IS TRICKY IN A FRONTEND-ONLY APP
// YouTube does not offer a public transcript API with CORS enabled. Scraping youtube.com/timedtext
// or the watch page from the browser is blocked by CORS, and public CORS proxies are unreliable
// (and would send your users' requests through a third party).
//
// THE REALISTIC, SUPPORTED APPROACH USED HERE (two tiers)
//  1. TRANSCRIPT SERVICE (optional): if VITE_TRANSCRIPT_API_KEY is set, call a hosted transcript API
//     (default shape: Supadata). These services are built to be called by apps and return the
//     real captions. Then we summarize that transcript with Gemini.
//  2. GEMINI VIDEO UNDERSTANDING (fallback): Gemini can ingest a *public* YouTube URL directly.
//     No transcript, no CORS issue. Works for public videos only (not private/unlisted-restricted,
//     age-restricted or live streams) and counts toward video token usage.
//
// If both fail the user gets a clear, actionable message and can paste the transcript on the Text tab.

import { parseYouTubeId } from '../utils/validators.js';
import { SummarizerError, summarizeContent, summarizeYouTubeDirect } from './geminiService.js';
import { clampText } from '../utils/validators.js';

const TRANSCRIPT_URL = import.meta.env.VITE_TRANSCRIPT_API_URL;
const TRANSCRIPT_KEY = import.meta.env.VITE_TRANSCRIPT_API_KEY;

export const canonicalUrl = (id) => `https://www.youtube.com/watch?v=${id}`;

/**
 * Fetches title/author/thumbnail through YouTube's public oEmbed endpoint (CORS-enabled).
 * Purely cosmetic: returns null on any failure. A 401/404 here also hints the video is private/removed.
 */
export async function fetchVideoMeta(videoId) {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(canonicalUrl(videoId))}&format=json`
    );
    if (!res.ok) return { unavailable: res.status === 401 || res.status === 404 };
    const data = await res.json();
    return {
      title: data.title,
      author: data.author_name,
      thumbnail: data.thumbnail_url,
    };
  } catch {
    return null;
  }
}

/**
 * Tier 1: ask the configured transcript service for the captions.
 * Returns the transcript text, or null when the service is not configured / has no transcript.
 */
async function fetchTranscript(videoId) {
  if (!TRANSCRIPT_URL || !TRANSCRIPT_KEY) return null;

  try {
    const endpoint = `${TRANSCRIPT_URL}?url=${encodeURIComponent(canonicalUrl(videoId))}&text=true`;
    const res = await fetch(endpoint, { headers: { 'x-api-key': TRANSCRIPT_KEY } });
    if (!res.ok) return null;
    const data = await res.json();

    // `content` is a string when text=true, otherwise an array of {text} segments.
    let text = '';
    if (typeof data.content === 'string') text = data.content;
    else if (Array.isArray(data.content)) text = data.content.map((s) => s.text).join(' ');
    text = text.replace(/\s+/g, ' ').trim();
    return text.length > 50 ? text : null;
  } catch {
    // Network/CORS failure: treat as "no transcript" and let the fallback run.
    return null;
  }
}

/**
 * Full YouTube pipeline. `onStatus` lets the UI show which stage is running.
 * Returns { ...summary, sourceLabel, notice? }.
 */
export async function summarizeYouTube(url, lengthId, onStatus = () => {}) {
  const videoId = parseYouTubeId(url);
  if (!videoId) throw new SummarizerError('Invalid YouTube URL.', 'BAD_URL');

  onStatus('Looking up the video…');
  const meta = await fetchVideoMeta(videoId);
  if (meta?.unavailable) {
    throw new SummarizerError(
      'This video appears to be private, removed, or not embeddable, so it cannot be summarized.',
      'VIDEO_UNAVAILABLE'
    );
  }
  const label = meta?.title ? `YouTube · ${meta.title}` : 'YouTube video';

  // ---- Tier 1: transcript ----
  onStatus('Fetching transcript…');
  const transcript = await fetchTranscript(videoId);
  if (transcript) {
    onStatus('Summarizing transcript with Gemini…');
    const { text, truncated } = clampText(transcript);
    const result = await summarizeContent(text, lengthId, 'YouTube video transcript');
    return {
      ...result,
      title: meta?.title || result.title,
      sourceLabel: label,
      thumbnail: meta?.thumbnail,
      notice: truncated ? 'The transcript was very long, so only the first part was summarized.' : null,
    };
  }

  // ---- Tier 2: Gemini watches the video ----
  onStatus('No transcript service available. Letting Gemini analyze the video…');
  try {
    const result = await summarizeYouTubeDirect(canonicalUrl(videoId), lengthId);
    return {
      ...result,
      title: meta?.title || result.title,
      sourceLabel: label,
      thumbnail: meta?.thumbnail,
      notice: 'No transcript was fetched; Gemini analyzed the video directly.',
    };
  } catch (err) {
    // Auth/quota/network problems are not about the video, so surface them untouched.
    if (['NO_KEY', 'BAD_KEY', 'RATE_LIMIT', 'NETWORK', 'MODEL_NOT_FOUND'].includes(err.code)) throw err;
    throw new SummarizerError(
      'Could not get content from this video. It may have no captions, be private, age-restricted, a live stream, or too long. ' +
        'Try another video, or paste the transcript into the Text tab.',
      'VIDEO_UNSUPPORTED'
    );
  }
}
