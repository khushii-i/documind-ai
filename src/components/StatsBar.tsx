import { Clock, FileText, Minimize2, Sparkles } from 'lucide-react';
import type { DocumentAnalytics } from '../types/summary';
import { formatReadingMinutes } from '../utils/analytics';

interface StatsBarProps {
  analytics: DocumentAnalytics;
}

export function StatsBar({ analytics }: StatsBarProps) {
  const retainedPercentage = Math.max(
    1,
    Math.min(100, Number((100 - analytics.reductionPercentage).toFixed(1)))
  );

  const metrics = [
    {
      label: 'Original Word Count',
      value: analytics.originalWordCount.toLocaleString(),
      subtext: `${formatReadingMinutes(analytics.originalReadingMinutes)} read · 200 WPM`,
      icon: FileText,
    },
    {
      label: 'Summary Word Count',
      value: analytics.summaryWordCount.toLocaleString(),
      subtext: `${formatReadingMinutes(analytics.summaryReadingMinutes)} read time`,
      icon: Sparkles,
    },
    {
      label: 'Content Reduction',
      value: `${analytics.reductionPercentage}%`,
      subtext: analytics.pageCount
        ? `${analytics.pageCount} PDF ${analytics.pageCount === 1 ? 'page' : 'pages'} processed`
        : `${analytics.characterCount.toLocaleString()} characters`,
      icon: Minimize2,
    },
    {
      label: 'Reading Time Saved',
      value: formatReadingMinutes(analytics.readingTimeSavedMinutes),
      subtext: 'Estimated comprehension gain',
      icon: Clock,
    },
  ];

  return (
    <section
      aria-label="Document Analytics"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
    >
      <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        {metrics.map((metric, idx) => {
          const Icon = metric.icon;
          const borderTopClass =
            idx >= 2 ? 'sm:border-t lg:border-t-0 border-slate-200' : '';
          return (
            <div key={metric.label} className={`p-5 ${borderTopClass}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">
                  {metric.label}
                </span>
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                </div>
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {metric.value}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                {metric.subtext}
              </p>
            </div>
          );
        })}
      </div>

      <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span className="font-medium text-slate-800">Compression Ratio</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {retainedPercentage}% condensed core retained from original text
            </span>
          </div>

          <div className="flex w-full items-center gap-3 sm:w-64">
            <div
              className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${retainedPercentage}%` }}
              />
            </div>
            <span className="font-mono text-xs font-semibold text-indigo-700 tabular-nums">
              -{analytics.reductionPercentage}%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
