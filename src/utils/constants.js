// Central place for app-wide constants so limits/labels are easy to tweak.

export const TABS = [
  { id: 'youtube', label: 'YouTube' },
  { id: 'text', label: 'Text' },
  { id: 'pdf', label: 'PDF' },
];

// Summary length presets. `instruction` is injected into the Gemini prompt.
export const LENGTHS = [
  {
    id: 'short',
    label: 'Short',
    hint: 'Quick gist',
    instruction:
      'Write a SHORT summary of 2-3 sentences. Provide 3-4 key points and 2 takeaways.',
  },
  {
    id: 'medium',
    label: 'Medium',
    hint: 'Balanced',
    instruction:
      'Write a MEDIUM summary of one or two compact paragraphs (about 120-180 words). Provide 5-6 key points and 3 takeaways.',
  },
  {
    id: 'detailed',
    label: 'Detailed',
    hint: 'In depth',
    instruction:
      'Write a DETAILED summary of three to four paragraphs (about 250-400 words) covering structure, arguments and supporting details. Provide 8-10 key points and 4-5 takeaways.',
  },
];

export const MAX_PDF_MB = 10;
export const MAX_PDF_BYTES = MAX_PDF_MB * 1024 * 1024;

export const MIN_TEXT_CHARS = 200;
// ~300k characters is roughly 75k tokens: comfortably inside Gemini's context window
// while keeping requests fast and cheap. Longer input is truncated with a warning.
export const MAX_TEXT_CHARS = 300_000;
