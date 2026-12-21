# DocuMind AI — Intelligent Document Summarizer

> **"Transform Long Documents into Clear Insights."**  
> An MCA Mid-Semester Academic Full-Stack Project combining React, Node.js/Express, multi-format document extraction (PDF, DOCX, TXT), Google Gemini abstractive AI summarization, and an automatic extractive NLP Demo Mode fallback.

---

## 1. Project Overview

**DocuMind AI** is a production-styled SaaS web application built to help students, researchers, and analysts convert lengthy documents into concise, structured insights. Users can upload PDF, Word (`.docx`), or plain text (`.txt`) files—or paste text directly—customize output length, format, and language, and inspect quantitative analytics such as word reduction percentage and estimated reading time saved.

---

## 2. Problem Statement

Modern academic and enterprise workflows generate massive volumes of multi-page PDFs, technical reports, and research literature. Reading every document end-to-end creates an acute information bottleneck. Traditional keyword search locates terms without synthesizing arguments, while manual skimming risks missing critical conclusions.

---

## 3. Project Objectives

1. **Multi-Format Ingestion**: Parse `.pdf`, `.docx`, and `.txt` uploads reliably on the backend with strict validation and automatic temporary file cleanup.
2. **Customizable Abstractive Summarization**: Integrate Google's `@google/genai` SDK (`gemini-4-hydrogen`) with structured JSON outputs supporting Short (20–25%), Medium (35–45%), and Detailed (55–65%) lengths, Bullet Points or Paragraph formats, English or Hindi output, and Key Takeaways.
3. **Large-Document Scalability**: Implement a map-reduce chunking pipeline for long documents exceeding single-pass context limits.
4. **Zero-Downtime Demo Mode**: Automatically activate a deterministic TF-weighted extractive NLP engine whenever no Gemini API key is configured, ensuring immediate local demonstrability.
5. **Document Analytics & Persistence**: Compute word counts, compression ratios, and reading time saved (at 200 WPM), and persist history in browser `localStorage`.

---

## 4. Features

- **Dual Input Workspace**: Drag-and-drop file uploader (`.pdf`, `.docx`, `.txt`, max 10 MB) and dedicated Paste Text workspace with a one-click sample academic text loader.
- **Interactive Customization Panel**: Length tiers (`Short`, `Medium`, `Detailed`), format (`Bullet Points`, `Paragraph`), language (`English`, `Hindi`), and `Include Key Takeaways` toggle.
- **Chunking-Based Large Document Synthesis**: Splits lengthy documents along paragraph/sentence boundaries, summarizes intermediate segments, and synthesizes a unified output.
- **Automatic Demo / Mock Mode**: Clearly labeled `"Demo Mode – AI API Not Connected"` extractive summarization engine when running without a Gemini API key or during controlled fallback.
- **Rich Output Viewer**: Displays central theme, formatted summary, key takeaways, mode indicator, timestamp, and **Copy Summary**, **Download TXT**, **Regenerate**, and **Clear** actions with toast notifications.
- **Dynamic Analytics Cards**: Original Word Count, Summary Word Count, Content Reduction %, and Reading Time Saved (200 WPM).
- **Searchable History**: Browser `localStorage` persistence with format filtering, reopen, individual delete, and clear history.
- **Academic About Page**: Comprehensive viva-ready documentation covering AI, NLP concepts, and architecture.

---

## 5. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, TypeScript, React Router DOM, Axios, Lucide React |
| **Backend** | Node.js, Express.js, Multer, CORS, Dotenv |
| **Document Parsing** | `pdf-parse` (PDF), `mammoth` (DOCX), Node `fs/promises` (TXT) |
| **AI & NLP** | `@google/genai` (`gemini-4-hydrogen`), Structured JSON Schema (`Type`), Extractive TF NLP Fallback |
| **Storage** | Modular browser `localStorage` adapter (ready for MongoDB/PostgreSQL replacement) |

---

## 6. Project Folder Structure

```text
documind-ai/
├── server/
│   ├── controllers/
│   │   └── summaryController.ts   # REST handlers for /health, /config, /summarize
│   ├── middleware/
│   │   ├── errorHandler.ts        # Centralized Multer & validation error responses
│   │   └── upload.ts              # Multer 10 MB + extension/MIME security filter
│   ├── routes/
│   │   └── summaryRoutes.ts       # Express /api router
│   ├── services/
│   │   ├── documentParser.ts      # PDF, DOCX, TXT extraction & 200 WPM analytics
│   │   ├── geminiService.ts       # @google/genai abstractive + chunking pipeline
│   │   └── mockSummaryService.ts  # Deterministic TF-weighted extractive Demo engine
│   ├── types/
│   │   └── summary.ts             # Backend TypeScript domain models
│   └── uploads/                   # Ephemeral temp upload directory (auto-cleaned)
├── src/
│   ├── components/
│   │   ├── FileUploader.tsx
│   │   ├── HistoryList.tsx
│   │   ├── LoadingSkeleton.tsx
│   │   ├── Navbar.tsx
│   │   ├── OutputViewer.tsx
│   │   ├── Sidebar.tsx
│   │   ├── StatsBar.tsx
│   │   ├── SummarizerWorkspace.tsx
│   │   ├── SummaryControls.tsx
│   │   ├── TextInput.tsx
│   │   └── Toast.tsx
│   ├── context/
│   │   └── AppContext.tsx
│   ├── pages/
│   │   ├── AboutPage.tsx
│   │   ├── Dashboard.tsx
│   │   ├── HistoryPage.tsx
│   │   ├── SettingsPage.tsx
│   │   └── SummarizePage.tsx
│   ├── services/
│   │   └── api.ts                 # Axios client
│   ├── types/
│   │   └── summary.ts
│   ├── utils/
│   │   ├── analytics.ts
│   │   └── storage.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── server.ts                      # Express + Vite unified server (port 3000)
├── index.html
├── package.json
├── .env.example
└── README.md
```

---

## 7. System Architecture & 8. Application Workflow

1. **Client Request**: User drops a document or pastes text in React, selects customization options, and clicks **Generate Summary**. Axios sends a `multipart/form-data` POST request to `/api/summarize`.
2. **Upload & Extraction**: Multer validates file size (`<= 10 MB`) and extension (`.pdf`, `.docx`, `.txt`). `documentParser.ts` extracts raw text, normalizes whitespace, and enforces a minimum 15-word validation check. The temporary file is immediately deleted inside a `finally` block.
3. **AI / Fallback Routing**:
   - If `GEMINI_API_KEY` is configured on the server, `geminiService.ts` uses single-pass or map-reduce chunked synthesis with `gemini-4-hydrogen` and returns structured JSON.
   - If `GEMINI_API_KEY` is absent (or upstream fails), `mockSummaryService.ts` runs extractive TF sentence ranking and marks the response as `"Demo Mode – AI API Not Connected"`.
4. **Analytics & Display**: The backend computes exact word reduction and reading time saved at 200 WPM. The frontend renders the analytics strip, summary viewer, and saves the entry to `localStorage`.

---

## 9. Installation Requirements

- **Node.js**: v20.x or v22.x (recommended `v22+`)
- **npm**: v10.x or newer

---

## 10–14. Local Setup & Running the Project

Because the Express backend integrates Vite middleware in development and serves `dist/` in production, both frontend and backend run cleanly from one command on **port 3000**.

```bash
# 1. Install all dependencies
npm install

# 2. Configure environment variables (optional for Demo Mode)
cp .env.example .env

# 3. Start the full-stack development server (Express API + Vite frontend)
npm run dev
```

Open **`http://localhost:3000`** in your browser.

### Production Build & Start

```bash
npm run build
npm start
```

### Environment Variable Configuration (`.env`)

| Variable | Description | Required? |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Google Gemini API key (server-side only). Leave unset to use Demo Mode. | Optional |
| `PORT` | Server listening port (defaults to `3000`). | Optional |
| `CORS_ORIGIN` | Allowed CORS origin (defaults to `*`). | Optional |

### Gemini API Key Setup

1. Obtain an API key from Google AI Studio.
2. Add `GEMINI_API_KEY="your_actual_key"` inside `.env` (never commit `.env` to Git, and never expose it in frontend `VITE_*` variables).
3. Restart the server (`npm run dev`). The sidebar engine indicator and `/api/config` will switch to **Gemini AI Connected**.

---

## 15. API Documentation

### `GET /api/health`
Returns server health and active summarization mode (`"ai"` or `"demo"`).

```json
{
  "status": "ok",
  "service": "DocuMind AI Backend",
  "mode": "demo",
  "model": "extractive-fallback",
  "timestamp": "2026-11-19T18:37:24.000Z"
}
```

### `GET /api/config`
Returns safe public capabilities without exposing any secrets.

### `POST /api/summarize`
Accepts `multipart/form-data` with:
- `file` (`.pdf`, `.docx`, or `.txt`, max 10 MB) **OR** `text` (string, >= 15 words)
- `length`: `"short" | "medium" | "detailed"`
- `format`: `"bullets" | "paragraph"`
- `language`: `"English" | "Hindi"`
- `includeTakeaways`: `"true" | "false"`
- `title` (optional document title)

Returns `{ success: true, data: SummaryResult }`.

---

## 16. Mock / Demo Mode Instructions

To demonstrate the application without an API key:
1. Ensure `GEMINI_API_KEY` is unset or remains `"MY_GEMINI_API_KEY"` in `.env`.
2. Start the app with `npm run dev`.
3. Upload any `.pdf`, `.docx`, or `.txt` file (or click **Load Sample Text** in the Paste Text tab).
4. Click **Generate Summary**. The extractive NLP engine ranks sentences by term-frequency and positional salience, respects Short/Medium/Detailed ratios and Bullet/Paragraph formatting, computes real analytics, and clearly displays **`Demo Mode – AI API Not Connected`**.

---

## 17. Troubleshooting

- **Scanned PDF returns empty text error**: Image-only PDFs contain no embedded text layer. Use a text-selectable PDF or paste the text directly.
- **Port 3000 already in use**: Set `PORT=3001` in `.env` when running outside restricted single-port environments.
- **TypeScript or lint checks**: Run `npm run lint` to verify type safety across both client and server modules.

---

## 18. Future Enhancements

- MongoDB / PostgreSQL cloud persistence with user authentication.
- Tesseract / Cloud Vision OCR support for scanned image-only PDFs.
- Semantic vector search & interactive multi-turn Q&A over uploaded documents.
- Export summaries directly to formatted `.pdf` or `.md` reports.
