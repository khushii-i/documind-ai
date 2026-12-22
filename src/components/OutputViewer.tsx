import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Info,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import type { SummaryResult } from '../types/summary';
import { buildDownloadableTxt, formatTimestamp } from '../utils/analytics';

interface OutputViewerProps {
  result: SummaryResult;
  onRegenerate: () => void;
  onClear: () => void;
  isRegenerating: boolean;
  canRegenerate: boolean;
}

export function OutputViewer({
  result,
  onRegenerate,
  onClear,
  isRegenerating,
  canRegenerate,
}: OutputViewerProps) {
  const { showToast } = useAppContext();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      const fullContent = buildDownloadableTxt(result);
      await navigator.clipboard.writeText(fullContent);
      setCopied(true);
      showToast('Summary copied to clipboard', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(
        'Clipboard access denied',
        'error',
        'Please copy the summary text manually.'
      );
    }
  };

  const handleDownloadTxt = () => {
    try {
      const content = buildDownloadableTxt(result);
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safeTitle = result.documentTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      a.href = url;
      a.download = `${safeTitle || 'documind-summary'}.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Downloaded summary (.txt)', 'success');
    } catch {
      showToast('Download failed', 'error', 'Could not create the summary file.');
    }
  };

  const formatLabel =
    result.options.format === 'bullets' ? 'Bullet Points' : 'Paragraph';
  const lengthLabel =
    result.options.length.charAt(0).toUpperCase() + result.options.length.slice(1);

  return (
    <motion.article
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
    >
      <div className="flex flex-col gap-4 border-b border-slate-200 bg-slate-50/50 px-6 py-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {result.documentTitle}
          </h2>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span
              className={`font-semibold ${
                result.mode === 'ai' ? 'text-indigo-700' : 'text-slate-700'
              }`}
            >
              {result.modeLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{lengthLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{result.options.language}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={result.generatedAt} className="tabular-nums">
              {formatTimestamp(result.generatedAt)}
            </time>
            {result.chunkCount > 1 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {result.chunkCount} chunks synthesized
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Summary</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download TXT</span>
          </button>

          {canRegenerate && (
            <button
              type="button"
              disabled={isRegenerating}
              onClick={onRegenerate}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Regenerate</span>
            </button>
          )}

          <button
            type="button"
            disabled={isRegenerating}
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-2xs transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {result.mode === 'demo' && result.fallbackNotice && (
        <div className="border-b border-amber-200 bg-amber-50/75 px-6 py-3 text-xs text-amber-900">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <span className="font-semibold">Local NLP Fallback:</span>{' '}
              <span>{result.fallbackNotice}</span>
            </div>
          </div>
        </div>
      )}

      {result.mode === 'demo' && !result.fallbackNotice && (
        <div className="border-b border-slate-200 bg-slate-50/80 px-6 py-2.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Info className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
            <span>
              <span className="font-medium text-slate-800">Local NLP Engine:</span>{' '}
              Summarized on the backend using extractive TF-weighted sentence ranking.
            </span>
          </div>
        </div>
      )}

      <div className="space-y-6 p-6 sm:p-7">
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 px-5 py-4">
          <p className="text-xs font-semibold text-indigo-700">Central Theme</p>
          <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-900">
            {result.centralTheme}
          </p>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Generated Summary
          </h3>
          {result.options.format === 'bullets' && result.bulletPoints.length > 0 ? (
            <ul className="mt-3.5 space-y-3 text-[15px] leading-relaxed text-slate-700">
              {result.bulletPoints.map((point, index) => (
                <li
                  key={`${index}-${point.slice(0, 16)}`}
                  className="flex items-start gap-3"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3.5 max-w-[74ch] space-y-3.5 text-[15px] leading-relaxed text-slate-700 whitespace-pre-line">
              {result.summaryText}
            </div>
          )}
        </div>

        {result.options.includeTakeaways && result.keyTakeaways.length > 0 && (
          <div className="border-t border-slate-200 pt-6">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Key Takeaways
            </h3>
            <ol className="mt-3.5 space-y-3 text-sm leading-relaxed text-slate-700">
              {result.keyTakeaways.map((takeaway, idx) => (
                <li
                  key={`${idx}-${takeaway.slice(0, 16)}`}
                  className="flex items-start gap-3"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 font-mono text-[11px] font-semibold text-indigo-700 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{takeaway}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </motion.article>
  );
}
