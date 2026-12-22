import { ArrowRight, BookOpen, FileText } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HistoryList } from '../components/HistoryList';
import { SummarizerWorkspace } from '../components/SummarizerWorkspace';
import { useAppContext } from '../context/AppContext';
import { formatReadingMinutes } from '../utils/analytics';

export function Dashboard() {
  const {
    backendConfig,
    history,
    openHistoryEntry,
    removeHistoryItem,
  } = useAppContext();
  const navigate = useNavigate();

  const workspaceTotals = useMemo(() => {
    const count = history.length;
    const totalWords = history.reduce(
      (sum, item) => sum + item.analytics.originalWordCount,
      0
    );
    const totalTimeSaved = history.reduce(
      (sum, item) => sum + item.analytics.readingTimeSavedMinutes,
      0
    );
    const avgReduction =
      count > 0
        ? (
            history.reduce(
              (sum, item) => sum + item.analytics.reductionPercentage,
              0
            ) / count
          ).toFixed(1)
        : '0.0';

    return { count, totalWords, totalTimeSaved, avgReduction };
  }, [history]);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 text-white shadow-sm sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl"
        />

        <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            <p className="text-xs font-medium text-indigo-300">
              {backendConfig
                ? `${backendConfig.modeLabel} · ${backendConfig.model}`
                : 'DocuMind AI · Intelligent Document Engine'}
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Transform Long Documents into Clear Insights.
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-[15px]">
              Upload PDF, Word (.docx), or plain text files—or paste text directly—to generate structured abstractive summaries, key takeaways, and quantitative comprehension analytics.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/summarize"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-500 whitespace-nowrap shrink-0"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Open Focused Workspace</span>
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-4 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Project Architecture</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-slate-300">Saved Summaries</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums">
                {workspaceTotals.count}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-slate-300">Words Analyzed</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums">
                {workspaceTotals.totalWords.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-slate-300">Avg. Reduction</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-indigo-300 tabular-nums">
                {workspaceTotals.avgReduction}%
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-slate-300">Total Time Saved</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums">
                {formatReadingMinutes(workspaceTotals.totalTimeSaved)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <SummarizerWorkspace />

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Recent Summaries
            </h2>
            <p className="text-xs text-slate-500">
              Reopen past summaries saved via the backend history API.
            </p>
          </div>

          {history.length > 0 && (
            <Link
              to="/history"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
            >
              <span>View all ({history.length})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        <HistoryList
          items={history}
          compact
          onOpen={(entry) => {
            openHistoryEntry(entry);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onDelete={removeHistoryItem}
          onEmptyAction={() => navigate('/summarize')}
        />
      </section>
    </div>
  );
}
