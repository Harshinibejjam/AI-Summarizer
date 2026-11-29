# ✨ Briefly – AI Summarizer

### Understand More. Read Less.

Briefly is an AI-powered content summarization web application that helps users understand lengthy content quickly. It uses **Google's Gemini API** to generate meaningful summaries of YouTube videos, text and PDF documents.

Users can choose between **Short, Medium and Detailed** summaries, making it easier to understand content and extract the most important information.

---

## 🚀 Features

- 🎥 **YouTube Summarization** – Summarize public YouTube videos using their transcripts or Gemini's direct video analysis.
- 📝 **Text Summarization** – Paste lengthy text and generate concise, meaningful summaries.
- 📄 **PDF Summarization** – Upload PDF documents and automatically extract their text for summarization.
- 📏 **Multiple Summary Lengths** – Choose between Short, Medium and Detailed summaries.
- 💡 **Structured Results** – Get summaries with a title, key points and main takeaways.
- 📋 **Copy Summary** – Copy generated summaries to the clipboard.
- 📥 **Download Summary** – Download summaries as `.txt` files.
- 📱 **Responsive Design** – Simple and user-friendly interface for desktop and mobile devices.
- ⚡ **Error Handling** – Handles invalid inputs, API errors, unavailable videos and network issues.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Building the user interface |
| Vite | Development server and build tool |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive design |
| Google Gemini API | AI-powered content summarization |
| PDF.js | Extracting text from PDF documents |

---

## 🔄 How It Works

### 1. 🎥 YouTube Summarization

1. User enters a YouTube video URL.
2. The application validates the URL and extracts the video ID.
3. It fetches video metadata using YouTube's oEmbed endpoint.
4. It attempts to retrieve the transcript using an external transcript service.
5. If the transcript is available, it sends the text to Gemini.
6. Otherwise, it attempts to send the public video URL directly to Gemini.
7. The generated summary is displayed.

### 2. 📝 Text Summarization

1. User pastes text into the input area.
2. The application validates the input.
3. The text and selected summary length are sent to Gemini.
4. Gemini generates a structured summary.
5. The result is displayed with key points and takeaways.

### 3. 📄 PDF Summarization

1. User uploads a PDF document.
2. PDF.js extracts text from the document.
3. The extracted text is sent to Gemini.
4. Gemini generates a structured summary.
5. The summary is displayed with key points and takeaways.

---

## 💡 Why Briefly?

Briefly makes it easier to consume lengthy information without spending hours reading or watching content. Whether it's a YouTube video, an article or a PDF document, Briefly helps users focus on what matters most.

---

### ✨ Briefly – Understand More. Read Less.
