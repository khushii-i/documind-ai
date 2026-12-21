import { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';

const PROCESSING_STAGES = [
  'Validating input & extracting document text',
  'Cleaning formatting & analyzing word density',
  'Synthesizing summary & key takeaways',
  'Computing document compression analytics',
];

export function LoadingSkeleton() {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStageIndex((prev) =>
        prev < PROCESSING_STAGES.length - 1 ? prev + 1 : prev
      );
    }, 950);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
          <span className="font-display text-sm font-semibold text-slate-900">
            Processing Document Pipeline
          </span>
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          Stage {stageIndex + 1} of {PROCESSING_STAGES.length}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {PROCESSING_STAGES.map((stage, idx) => {
          const isComplete = idx < stageIndex;
          const isCurrent = idx === stageIndex;
          return (
            <div
              key={stage}
              className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs ${
                isCurrent
                  ? 'border-indigo-200 bg-indigo-50/70 font-medium text-indigo-800'
                  : isComplete
                    ? 'border-slate-200 bg-slate-50 text-slate-600'
                    : 'border-slate-100 bg-white text-slate-400'
              }`}
            >
              {isComplete ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              ) : isCurrent ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-indigo-600" />
              ) : (
                <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300" />
              )}
              <span className="truncate">{stage}</span>
            </div>
          );
        })}
      </div>

      <div className="space-y-3 pt-2 animate-pulse" aria-hidden="true">
        <div className="h-5 w-2/5 rounded-md bg-slate-200" />
        <div className="h-3.5 w-3/4 rounded-md bg-slate-100" />
        <div className="space-y-2 pt-2">
          <div className="h-3.5 w-full rounded-md bg-slate-100" />
          <div className="h-3.5 w-11/12 rounded-md bg-slate-100" />
          <div className="h-3.5 w-5/6 rounded-md bg-slate-100" />
          <div className="h-3.5 w-4/5 rounded-md bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
