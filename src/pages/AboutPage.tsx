export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold text-indigo-600">
          MCA Mid-Semester Academic Project
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          DocuMind AI — Intelligent Document Summarizer
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          An end-to-end full-stack web application demonstrating practical document parsing, Natural Language Processing (NLP), RESTful API architecture, and transformer-based abstractive summarization powered by Google Gemini.
        </p>
      </header>

      <div className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            01. Project Introduction & Problem Statement
          </h2>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
            <p>
              Students, researchers, legal analysts, and software engineers routinely navigate dense multi-page PDFs, specification documents, and academic papers. Manually skimming lengthy material to isolate core arguments consumes significant reading bandwidth and slows decision-making.
            </p>
            <p>
              DocuMind AI addresses this information bottleneck by combining automated server-side text extraction with configurable abstractive AI summarization and real-time comprehension analytics in a cohesive SaaS dashboard.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              02. Project Objectives
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>• Parse multi-format documents (PDF, DOCX, TXT) cleanly on the server.</li>
              <li>• Deliver customizable abstractive summaries (length, format, language, takeaways).</li>
              <li>• Handle long documents reliably via paragraph-aware chunking and synthesis.</li>
              <li>• Guarantee zero-downtime demonstration with automatic extractive Demo Mode fallback.</li>
              <li>• Quantify compression ratio and reading time saved at 200 WPM.</li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              03. Proposed System & Architecture
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>• Client Layer: React 19, Vite, Tailwind CSS, React Router, Axios.</li>
              <li>• API Layer: Node.js & Express.js REST endpoints with Multer validation.</li>
              <li>• Extraction Layer: PDFParse for PDFs, Mammoth.js for DOCX, UTF-8 buffer for TXT.</li>
              <li>• AI Layer: Server-side @google/genai SDK (Gemini 4 Hydrogen) + TF-scored extractive fallback.</li>
              <li>• Persistence Layer: Modular browser localStorage history adapter.</li>
            </ul>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            04. Role of Artificial Intelligence & NLP Concepts
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-5 text-sm leading-relaxed text-slate-600 md:grid-cols-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Abstractive Summarization (Gemini AI)
              </h3>
              <p className="mt-1.5">
                Unlike simple sentence cropping, transformer-based language models use self-attention to comprehend global context, eliminate redundancy, resolve cross-paragraph references, and compose original, concise prose aligned to target density and language constraints.
              </p>
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Extractive NLP Fallback (Demo Mode)
              </h3>
              <p className="mt-1.5">
                When no API key is present, DocuMind AI runs a deterministic NLP scoring pipeline: tokenizing sentences, filtering stop words, computing normalized term-frequency weights, applying positional salience boosts, and reconstructing top sentences in narrative order.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            05. End-to-End System Workflow
          </h2>
          <ol className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Upload or Paste',
                desc: 'Client validates file type (.pdf, .docx, .txt <= 10 MB) or text length and sends multipart payload.',
              },
              {
                step: '02',
                title: 'Extract & Clean',
                desc: 'Backend extracts raw text, normalizes whitespace, validates content, and deletes temp uploads.',
              },
              {
                step: '03',
                title: 'Chunk & Summarize',
                desc: 'Gemini synthesizes single-pass or map-reduce chunks; Demo Mode runs extractive scoring if offline.',
              },
              {
                step: '04',
                title: 'Analyze & Export',
                desc: 'Metrics compute word reduction and time saved; user copies, downloads TXT, or reopens from history.',
              },
            ].map((item) => (
              <li
                key={item.step}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-4"
              >
                <span className="font-mono text-xs font-semibold text-indigo-600">
                  Step {item.step}
                </span>
                <p className="mt-1 font-display text-sm font-semibold text-slate-900">
                  {item.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              06. Key Features Implemented
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>• Drag-and-drop file uploader with strict size & MIME validation</li>
              <li>• Customizable Short / Medium / Detailed output ratios</li>
              <li>• Bullet Points & Paragraph formatting with English & Hindi support</li>
              <li>• One-click Clipboard Copy, TXT Report Export, and History Persistence</li>
              <li>• Automatic temporary upload deletion and error-safe API architecture</li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              07. Future Scope
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>• MongoDB or PostgreSQL persistence with multi-user authentication</li>
              <li>• OCR pipeline integration for scanned image-only PDFs</li>
              <li>• Interactive document Q&A chat over extracted vector embeddings</li>
              <li>• Batch multi-document comparative synthesis and PDF/Markdown export</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
