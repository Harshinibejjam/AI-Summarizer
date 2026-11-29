# Briefly — AI Summarizer (frontend only)

Summarize **YouTube videos, pasted text and PDFs** with the **Gemini API**.
React + Vite + Tailwind CSS. **No backend** — everything runs in the browser.

## 1. Run it locally

Requires Node.js 18+ (you already have Node and npm).

```bash
cd AI-Summarizer
npm install
# open .env and paste your key (free key: https://aistudio.google.com/apikey)
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173). After editing `.env` always restart `npm run dev`.

Production build: `npm run build` (output in `dist/`), preview with `npm run preview`.

## 2. IMPORTANT: API key security

Vite copies every `VITE_*` variable into the JavaScript bundle. **Anyone who opens your deployed site can open DevTools and read the Gemini key**, then use up your quota or billing.

- OK: local development, a private demo, a classroom project.
- NOT OK: a public production site. For that, put a small server/serverless proxy in front of Gemini so the key stays on the server (deliberately out of scope here, since this project is frontend-only).
- Mitigations if you must deploy: restrict the key (HTTP referrer restriction and a low quota in Google AI Studio / Cloud Console), use a throwaway key, and never commit `.env` (it is already in `.gitignore`).

## 3. How YouTube summarization works (and why it is not trivial)

Browsers cannot read YouTube transcripts directly: YouTube has no public CORS-enabled transcript API, and scraping the watch page/timedtext endpoint from the browser is blocked by CORS. Public CORS proxies are unreliable and route user traffic through strangers, so this project does **not** use them.

Instead it uses two supported tiers (`src/services/youtubeService.js`):

1. **Transcript API (optional).** If `VITE_TRANSCRIPT_API_KEY` is set, the app calls a hosted transcript service (default shape: [Supadata](https://supadata.ai); change `VITE_TRANSCRIPT_API_URL` / the parsing in `fetchTranscript` for another provider). The real captions are then summarized by Gemini. Confirm the provider's current request/response format and that its API allows browser (CORS) calls and a browser-exposed key; if not, this tier simply fails and tier 2 runs.
2. **Gemini video understanding (fallback, needs no extra key).** Gemini can ingest a **public** YouTube URL directly, so no transcript fetch and no CORS issue.

Graceful failures: invalid URL (validated before any request), private/removed videos (detected via the CORS-enabled YouTube oEmbed endpoint), no captions / age-restricted / live / too-long videos (friendly message suggesting the Text tab), plus key, quota and network errors.

## 4. Project structure and what each file does

```
AI-Summarizer/
├── index.html              HTML shell, loads the Plus Jakarta Sans font and /src/main.jsx
├── package.json            dependencies + scripts (dev / build / preview)
├── vite.config.js          enables React and the Tailwind v4 Vite plugin
├── .env / .env.example     configuration (Gemini key + model, transcript API)
├── public/favicon.svg      tab icon
└── src/
    ├── main.jsx            mounts <App/> and imports the global CSS
    ├── index.css           Tailwind import, brand gradients, cards, animations
    ├── App.jsx             root: Navbar + switches between Home and Summarizer pages
    ├── pages/
    │   ├── HomePage.jsx        hero ("Understand More. Read Less."), 3 feature cards, how-it-works
    │   └── SummarizerPage.jsx  tabs, inputs, length picker, generate flow, loading/error/result states
    ├── components/
    │   ├── Navbar.jsx / Logo.jsx   sticky nav (hamburger on mobile) and brand mark
    │   ├── FeatureCard.jsx         clickable home card
    │   ├── TabSwitcher.jsx         YouTube | Text | PDF segmented control
    │   ├── LengthSelector.jsx      Short / Medium / Detailed radio cards
    │   ├── YouTubeInput.jsx        URL field + live thumbnail preview
    │   ├── TextInput.jsx           big textarea + word/character counter
    │   ├── PdfUpload.jsx           drag-and-drop / click upload, file chip
    │   ├── LoadingState.jsx        animated orb, live progress message, skeleton lines
    │   ├── ErrorBanner.jsx         dismissible error alert
    │   ├── ConfigNotice.jsx        warning when no Gemini key is set
    │   ├── ResultView.jsx          summary, key points, takeaways, Copy / Download / Summarize another
    │   └── Icons.jsx               inline SVG icons
    ├── services/               (all network + content-processing logic, no UI)
    │   ├── geminiService.js
    │   ├── youtubeService.js
    │   └── pdfService.js
    └── utils/
        ├── constants.js        tabs, length presets (prompt instructions), size limits
        ├── validators.js       URL / text / PDF validation
        └── exportUtils.js      clipboard, TXT download, plain-text formatting
```

### Key functions

**`services/geminiService.js`**
- `isGeminiConfigured()` – true if a real key is in `.env`.
- `generate(parts, sourceKind, lengthId)` – the single function that POSTs to `…/models/{model}:generateContent`. Sends the key in the `x-goog-api-key` header, a system prompt built by `buildPrompt`, and `responseMimeType: application/json` with a `responseSchema`, so Gemini returns `{title, summary, keyPoints[], takeaways[]}` as JSON. Handles blocked content, empty replies and bad JSON.
- `errorFromResponse()` – converts HTTP 400/401/403/404/429/5xx into plain-English messages.
- `summarizeContent(text, lengthId, kind)` – summarizes text (used for text, PDF text and transcripts).
- `summarizeYouTubeDirect(url, lengthId)` – sends the YouTube URL to Gemini as `fileData`.
- `SummarizerError` – error class with a friendly `message` and a `code`.

**`services/youtubeService.js`**
- `fetchVideoMeta(id)` – title/thumbnail via oEmbed (CORS-enabled); detects private/removed videos.
- `fetchTranscript(id)` – tier 1 transcript service call; returns `null` on any failure so tier 2 can run.
- `summarizeYouTube(url, length, onStatus)` – orchestrates validation → metadata → transcript → Gemini (or direct video fallback), reporting progress to the UI.

**`services/pdfService.js`**
- `extractPdfText(file, onProgress)` – loads the PDF with PDF.js in a web worker, reads each page's text (max 300 pages), detects password-protected and scanned/image-only PDFs.

**`utils/validators.js`**
- `parseYouTubeId(url)` – supports watch, youtu.be, shorts, embed, live and mobile URLs.
- `validateYouTubeUrl`, `validateText` (min 200 chars), `validatePdfFile` (type, non-empty, max 10 MB), `clampText` (caps at 300k characters).

**`utils/exportUtils.js`**
- `summaryToPlainText`, `copyToClipboard` (with legacy fallback), `downloadTxt`, `slugify`.

## 5. Customizing

- Model: change `VITE_GEMINI_MODEL` in `.env` (the app also falls back through `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-3.6-flash`, `gemini-3.1-flash-lite`; old 2.5 models are restricted for new keys) (e.g. if Google retires a model name).
- Length presets and the instructions given to Gemini: `src/utils/constants.js`.
- Limits (PDF size, text length): same file.
- Colors: `--brand-*` variables at the top of `src/index.css`.

## 6. Known limitations

- Scanned (image-only) PDFs are not supported (no OCR).
- Very long input is truncated (clearly flagged in the result).
- Direct YouTube analysis works for public videos only and can fail for very long, live or age-restricted videos.
- The API key is visible in the browser (see section 2).
