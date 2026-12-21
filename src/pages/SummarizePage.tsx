import { SummarizerWorkspace } from '../components/SummarizerWorkspace';

export function SummarizePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Summarize Document
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Upload a PDF, Word (.docx), or TXT file or paste text to synthesize an abstractive summary.
        </p>
      </div>

      <SummarizerWorkspace />
    </div>
  );
}
