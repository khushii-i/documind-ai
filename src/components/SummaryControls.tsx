import { AlignLeft, Globe, List, Loader2, Sparkles } from 'lucide-react';
import type {
  SummarizeOptions,
  SummaryFormat,
  SummaryLanguage,
  SummaryLength,
} from '../types/summary';

interface SummaryControlsProps {
  options: SummarizeOptions;
  onChange: (next: SummarizeOptions) => void;
  onGenerate: () => void;
  canGenerate: boolean;
  isGenerating: boolean;
}

const LENGTH_OPTIONS: {
  value: SummaryLength;
  label: string;
  hint: string;
  bars: number;
}[] = [
  { value: 'short', label: 'Short', hint: '20–25%', bars: 1 },
  { value: 'medium', label: 'Medium', hint: '35–45%', bars: 2 },
  { value: 'detailed', label: 'Detailed', hint: '55–65%', bars: 3 },
];

const FORMAT_OPTIONS: {
  value: SummaryFormat;
  label: string;
  icon: typeof List;
}[] = [
  { value: 'bullets', label: 'Bullet Points', icon: List },
  { value: 'paragraph', label: 'Paragraph', icon: AlignLeft },
];

const LANGUAGE_OPTIONS: SummaryLanguage[] = ['English', 'Hindi'];

export function SummaryControls({
  options,
  onChange,
  onGenerate,
  canGenerate,
  isGenerating,
}: SummaryControlsProps) {
  return (
    <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Summary Customization
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Tailor output density, structure, and language to your reading goal.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <span className="mb-2 block text-xs font-medium text-slate-700">
            Summary Length
          </span>
          <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1">
            {LENGTH_OPTIONS.map((item) => {
              const active = options.length === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => onChange({ ...options, length: item.value })}
                  className={`flex flex-col items-center justify-center rounded-md px-2 py-2.5 text-center transition-all duration-150 whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/90'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <div className="mb-1.5 flex items-center gap-0.5" aria-hidden="true">
                    {[1, 2, 3].map((step) => (
                      <span
                        key={step}
                        className={`h-1 w-3 rounded-full transition-colors ${
                          step <= item.bars
                            ? active
                              ? 'bg-indigo-600'
                              : 'bg-slate-400'
                            : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-semibold">{item.label}</span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {item.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-2 block text-xs font-medium text-slate-700">
            Summary Format
          </span>
          <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1">
            {FORMAT_OPTIONS.map((item) => {
              const Icon = item.icon;
              const active = options.format === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => onChange({ ...options, format: item.value })}
                  className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-all duration-150 whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/90'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      active ? 'text-indigo-600' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <Globe className="h-3.5 w-3.5 text-slate-400" />
            <span>Output Language</span>
          </span>
          <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1">
            {LANGUAGE_OPTIONS.map((lang) => {
              const active = options.language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => onChange({ ...options, language: lang })}
                  className={`rounded-md px-3 py-2 text-xs font-medium transition-all duration-150 whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/90'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'Hindi' ? 'Hindi (हिन्दी)' : 'English'}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <div className="pr-4">
            <label
              htmlFor="key-takeaways-toggle"
              className="block text-xs font-medium text-slate-800"
            >
              Include Key Takeaways
            </label>
            <p className="text-[11px] text-slate-500">
              Extract 3–5 headline action insights separately
            </p>
          </div>

          <button
            id="key-takeaways-toggle"
            type="button"
            role="switch"
            aria-checked={options.includeTakeaways}
            disabled={isGenerating}
            onClick={() =>
              onChange({
                ...options,
                includeTakeaways: !options.includeTakeaways,
              })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
              options.includeTakeaways ? 'bg-indigo-600' : 'bg-slate-200'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                options.includeTakeaways ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      <button
        type="button"
        disabled={!canGenerate || isGenerating}
        onClick={onGenerate}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:from-indigo-700 hover:to-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-500 disabled:shadow-none whitespace-nowrap"
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Generating Summary…</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>Generate Summary</span>
          </>
        )}
      </button>
    </div>
  );
}
