// All communication with the Gemini API lives here. UI components never call fetch directly.
//
// SECURITY NOTE: this is a frontend-only app, so the API key is read from a VITE_* variable and
// is therefore embedded in the JavaScript sent to every visitor. Anyone can extract it.
// Use it for local development/demos only; in production put a server-side proxy in front of Gemini.

import { LENGTHS } from '../utils/constants.js';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-3.8-flash';
const endpointFor = (model) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

// If the preferred model is overloaded (HTTP 503/500) or rate limited (429), we retry it once and
// then fall back to these alternatives. Duplicates are removed.
const MODEL_CHAIN = [...new Set([MODEL, 'gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.1-flash-lite'])];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** True when a real-looking key has been configured. */
export function isGeminiConfigured() {
  return Boolean(API_KEY) && !API_KEY.startsWith('your_');
}

/** Error type carrying a user-friendly message and a machine-readable code. */
export class SummarizerError extends Error {
  constructor(message, code = 'UNKNOWN') {
    super(message);
    this.name = 'SummarizerError';
    this.code = code;
  }
}

// Gemini "structured output": forces the model to return JSON matching this schema,
// so we never have to parse free-form markdown.
const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING', description: 'A short descriptive title (max 10 words).' },
    summary: { type: 'STRING', description: 'The summary text. Paragraphs separated by \\n\\n.' },
    keyPoints: { type: 'ARRAY', items: { type: 'STRING' } },
    takeaways: { type: 'ARRAY', items: { type: 'STRING' } },
  },
  required: ['title', 'summary', 'keyPoints', 'takeaways'],
};

/** Builds the instruction prompt for a given source type and length preset. */
function buildPrompt(sourceKind, lengthId) {
  const length = LENGTHS.find((l) => l.id === lengthId) || LENGTHS[1];
  return [
    `You are an expert summarizer. Summarize the provided ${sourceKind}.`,
    length.instruction,
    'Rules:',
    '- Be faithful to the source; never invent facts that are not in it.',
    '- "keyPoints" are the most important specific facts, ideas or steps (one sentence each).',
    '- "takeaways" are the high-level conclusions or lessons a reader should remember.',
    '- Write in the same language as the source.',
    '- Return only JSON matching the provided schema.',
  ].join('\n');
}

/** Maps HTTP failures to messages a person can act on. */
function errorFromResponse(status, body) {
  const apiMessage = body?.error?.message || '';
  if (status === 400 && /api key/i.test(apiMessage)) {
    return new SummarizerError('The Gemini API key is invalid. Check VITE_GEMINI_API_KEY in your .env file.', 'BAD_KEY');
  }
  if (status === 400) {
    return new SummarizerError(`Gemini rejected the request: ${apiMessage || 'bad request'}`, 'BAD_REQUEST');
  }
  if (status === 401 || status === 403) {
    return new SummarizerError(
      'Gemini denied access. Your API key may be invalid, restricted, or the model/video is not permitted for this key.',
      'FORBIDDEN'
    );
  }
  if (status === 404) {
    return new SummarizerError(
      `None of the configured Gemini models are available to your API key (tried: ${MODEL_CHAIN.join(', ')}). Set VITE_GEMINI_MODEL in .env to a current model from https://ai.google.dev/gemini-api/docs/models.`,
      'MODEL_NOT_FOUND'
    );
  }
  if (status === 429) {
    return new SummarizerError('Rate limit or quota reached. Wait a minute and try again.', 'RATE_LIMIT');
  }
  if (status >= 500) {
    return new SummarizerError(
      `Gemini is temporarily unavailable (HTTP ${status}${apiMessage ? `: ${apiMessage}` : ''}). Please try again shortly.`,
      'SERVER'
    );
  }
  return new SummarizerError(apiMessage || `Unexpected error (HTTP ${status}).`, 'UNKNOWN');
}

/** Parses the model's JSON, tolerating accidental ```json fences. */
function parseModelJson(raw) {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  let data;
  try {
    data = JSON.parse(cleaned);
  } catch {
    throw new SummarizerError('The AI returned an unreadable response. Please try again.', 'BAD_JSON');
  }
  const asList = (v) => (Array.isArray(v) ? v.map(String).filter(Boolean) : []);
  return {
    title: String(data.title || 'Summary'),
    summary: String(data.summary || '').trim(),
    keyPoints: asList(data.keyPoints),
    takeaways: asList(data.takeaways),
  };
}

/** Low-level call: sends `parts` (text and/or fileData) and returns the structured summary. */
async function generate(parts, sourceKind, lengthId) {
  if (!isGeminiConfigured()) {
    throw new SummarizerError(
      'Gemini API key is missing. Add VITE_GEMINI_API_KEY to your .env file and restart the dev server.',
      'NO_KEY'
    );
  }

  // Try each model in turn; retry transient failures (500/503/429) once with a short pause.
  let body = null;
  let lastError = null;
  outer: for (const model of MODEL_CHAIN) {
    for (let attempt = 0; attempt < 2; attempt++) {
      let response;
      try {
        response = await fetch(endpointFor(model), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: buildPrompt(sourceKind, lengthId) }] },
            contents: [{ role: 'user', parts }],
            generationConfig: {
              temperature: 0.3,
              responseMimeType: 'application/json',
              responseSchema: RESPONSE_SCHEMA,
            },
          }),
        });
      } catch {
        throw new SummarizerError('Network error: could not reach Gemini. Check your internet connection.', 'NETWORK');
      }

      let json = null;
      try {
        json = await response.json();
      } catch {
        /* non-JSON error body */
      }

      if (response.ok) {
        body = json;
        break outer;
      }

      lastError = errorFromResponse(response.status, json);
      // 404 = this model is retired / not available to this key: skip straight to the next model.
      if (response.status === 404) continue outer;
      const transient = response.status >= 500 || response.status === 429;
      if (!transient) throw lastError; // bad key, bad request, etc.: retrying will not help
      if (attempt === 0) await sleep(1500); // brief pause, then one more try on the same model
    }
    // this model kept failing: loop continues with the next model
  }
  if (!body) throw lastError || new SummarizerError('Gemini request failed.', 'UNKNOWN');

  if (body?.promptFeedback?.blockReason) {
    throw new SummarizerError(
      `The content was blocked by Gemini's safety filters (${body.promptFeedback.blockReason}).`,
      'BLOCKED'
    );
  }
  const candidate = body?.candidates?.[0];
  const text = candidate?.content?.parts?.map((p) => p.text || '').join('') || '';
  if (!text) {
    throw new SummarizerError(
      candidate?.finishReason && candidate.finishReason !== 'STOP'
        ? `Gemini stopped without an answer (${candidate.finishReason}).`
        : 'Gemini returned an empty response. Please try again.',
      'EMPTY'
    );
  }
  return parseModelJson(text);
}

/**
 * Summarize plain text (also used for PDF text and YouTube transcripts).
 * @param {string} text        content to summarize
 * @param {string} lengthId    'short' | 'medium' | 'detailed'
 * @param {string} sourceKind  human label used in the prompt, e.g. "article", "PDF document", "video transcript"
 */
export function summarizeContent(text, lengthId, sourceKind = 'text') {
  return generate([{ text }], sourceKind, lengthId);
}

/**
 * Summarize a public YouTube video by passing its URL straight to Gemini
 * (Gemini can process public YouTube videos natively, so no transcript scraping / CORS is involved).
 */
export function summarizeYouTubeDirect(videoUrl, lengthId) {
  return generate(
    [
      { fileData: { fileUri: videoUrl, mimeType: 'video/*' } },
      { text: 'Summarize this video.' },
    ],
    'YouTube video',
    lengthId
  );
}
