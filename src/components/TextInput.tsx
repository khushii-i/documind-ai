import { Eraser, Sparkles } from 'lucide-react';
import { countWords, SAMPLE_ACADEMIC_TEXT } from '../utils/analytics';

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  documentTitle: string;
  onTitleChange: (title: string) => void;
  disabled?: boolean;
}

export function TextInput({
  value,
  onChange,
  documentTitle,
  onTitleChange,
  disabled = false,
}: TextInputProps) {
  const words = countWords(value);
  const chars = value.length;

  const handleLoadSample = () => {
    onChange(SAMPLE_ACADEMIC_TEXT);
    if (!documentTitle.trim()) {
      onTitleChange('Automated Text Summarization & NLP Pipelines');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <label htmlFor="doc-title-input" className="sr-only">
            Document Title (Optional)
          </label>
          <input
            id="doc-title-input"
            type="text"
            value={documentTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            disabled={disabled}
            placeholder="Optional document title (e.g., Research Paper Abstract)"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-50 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Load Sample Text</span>
          </button>

          {value.length > 0 && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                onChange('');
                onTitleChange('');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="paste-text-area" className="sr-only">
          Paste or type document text
        </label>
        <textarea
          id="paste-text-area"
          rows={9}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="Paste your article, research paper, lecture notes, or report here (minimum 15 words)..."
          className="w-full resize-y rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
        />
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Minimum 15 words required for meaningful synthesis</span>
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span>{words.toLocaleString()} words</span>
          <span aria-hidden="true">·</span>
          <span>{chars.toLocaleString()} chars</span>
        </div>
      </div>
    </div>
  );
}
