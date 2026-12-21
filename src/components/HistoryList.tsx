import { AlignLeft, ArrowUpRight, FileText, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { HistoryEntry, SummaryFormat } from '../types/summary';
import { formatReadingMinutes, formatTimestamp } from '../utils/analytics';

interface HistoryListProps {
  items: HistoryEntry[];
  onOpen: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClearAll?: () => void;
  compact?: boolean;
  onEmptyAction?: () => void;
}

export function HistoryList({
  items,
  onOpen,
  onDelete,
  onClearAll,
  compact = false,
  onEmptyAction,
}: HistoryListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'all' | SummaryFormat>('all');

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesFormat =
        formatFilter === 'all' || item.options.format === formatFilter;
      const matchesQuery =
        !query ||
        item.documentTitle.toLowerCase().includes(query) ||
        item.centralTheme.toLowerCase().includes(query);
      return matchesFormat && matchesQuery;
    });
  }, [items, searchQuery, formatFilter]);

  const displayed = compact ? filtered.slice(0, 5) : filtered;

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center shadow-2xs">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
          <FileText className="h-5 w-5" />
        </div>
        <h3 className="font-display text-sm font-semibold text-slate-900">
          No summaries saved yet
        </h3>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
          Generated document summaries are automatically saved to your browser history for instant review and export.
        </p>
        {onEmptyAction && (
          <button
            type="button"
            onClick={onEmptyAction}
            className="mt-4 inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap"
          >
            Summarize Your First Document
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
      {!compact && (
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved summaries..."
              aria-label="Search saved summaries"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['all', 'bullets', 'paragraph'] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setFormatFilter(filter)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    formatFilter === filter
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {filter === 'all'
                    ? 'All'
                    : filter === 'bullets'
                      ? 'Bullet Points'
                      : 'Paragraph'}
                </button>
              ))}
            </div>

            {onClearAll && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear History</span>
              </button>
            )}
          </div>
        </div>
      )}

      {displayed.length === 0 ? (
        <div className="px-6 py-8 text-center text-xs text-slate-500">
          No saved summaries match your current search or filter.
        </div>
      ) : (
        <div className="divide-y divide-slate-200">
          {displayed.map((entry) => {
            const lengthLabel =
              entry.options.length.charAt(0).toUpperCase() +
              entry.options.length.slice(1);
            const formatLabel =
              entry.options.format === 'bullets' ? 'Bullets' : 'Paragraph';
            const SourceIcon = entry.sourceType === 'text' ? AlignLeft : FileText;

            return (
              <div
                key={entry.id}
                className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-50/90 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
                    <SourceIcon className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <button
                      type="button"
                      onClick={() => onOpen(entry)}
                      className="group flex max-w-full items-center gap-1.5 text-left font-display text-sm font-semibold text-slate-900 hover:text-indigo-700"
                    >
                      <span className="truncate">{entry.documentTitle}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-600" />
                    </button>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="tabular-nums">
                        {formatTimestamp(entry.generatedAt)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{lengthLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-slate-700">
                        {entry.analytics.reductionPercentage}% reduced
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatReadingMinutes(entry.analytics.readingTimeSavedMinutes)} saved
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-medium ${
                          entry.mode === 'ai' ? 'text-indigo-700' : 'text-amber-700'
                        }`}
                      >
                        {entry.mode === 'ai' ? 'Gemini AI' : 'Demo Mode'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 pl-12 sm:pl-0">
                  <button
                    type="button"
                    onClick={() => onOpen(entry)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 whitespace-nowrap shrink-0"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(entry.id)}
                    aria-label={`Delete ${entry.documentTitle}`}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
