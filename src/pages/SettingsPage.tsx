import { CheckCircle2, RefreshCw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { fetchBackendHealth } from '../services/api';
import type {
  BackendHealth,
  SummaryFormat,
  SummaryLanguage,
  SummaryLength,
} from '../types/summary';

export function SettingsPage() {
  const {
    backendConfig,
    refreshBackendConfig,
    settings,
    updateSettings,
    history,
    clearAllHistory,
    showToast,
  } = useAppContext();

  const [health, setHealth] = useState<BackendHealth | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const handleCheckConnection = async () => {
    setCheckingHealth(true);
    try {
      const [h] = await Promise.all([
        fetchBackendHealth(),
        refreshBackendConfig(),
      ]);
      setHealth(h);
      showToast('Backend connection verified', 'success');
    } catch {
      showToast('Unable to reach backend /api/health', 'error');
    } finally {
      setCheckingHealth(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Configure default summarization preferences, inspect backend engine status, and manage saved history storage.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Backend Summarization Engine
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              API credentials are managed securely on the server environment; no keys are stored in the browser.
            </p>
          </div>

          <button
            type="button"
            disabled={checkingHealth}
            onClick={handleCheckConnection}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${checkingHealth ? 'animate-spin' : ''}`}
            />
            <span>Verify Backend</span>
          </button>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-slate-500">Active Mode</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {backendConfig ? backendConfig.modeLabel : 'Unavailable'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Engine / Model</dt>
            <dd className="mt-1 font-mono text-xs font-medium text-slate-900">
              {backendConfig ? backendConfig.model : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Max Upload Limit</dt>
            <dd className="mt-1 font-mono text-xs font-medium text-slate-900 tabular-nums">
              {backendConfig
                ? `${Math.round(backendConfig.maxFileSizeBytes / (1024 * 1024))} MB (.pdf, .docx, .txt)`
                : '10 MB'}
            </dd>
          </div>
        </dl>

        {health && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Health check passed ({health.status}) · Mode:{' '}
              {health.mode === 'ai' ? 'Gemini AI' : 'Local NLP'}
              {typeof health.historyCount === 'number'
                ? ` · History records: ${health.historyCount}`
                : ''}
            </span>
          </div>
        )}
      </section>

      <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Default Summarization Preferences
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            These defaults pre-populate the customization panel whenever you open a new workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="default-length"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Default Length
            </label>
            <select
              id="default-length"
              value={settings.defaultLength}
              onChange={(e) =>
                updateSettings({
                  ...settings,
                  defaultLength: e.target.value as SummaryLength,
                })
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="short">Short (20–25%)</option>
              <option value="medium">Medium (35–45%)</option>
              <option value="detailed">Detailed (55–65%)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="default-format"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Default Format
            </label>
            <select
              id="default-format"
              value={settings.defaultFormat}
              onChange={(e) =>
                updateSettings({
                  ...settings,
                  defaultFormat: e.target.value as SummaryFormat,
                })
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="bullets">Bullet Points</option>
              <option value="paragraph">Paragraph</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="default-language"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Default Language
            </label>
            <select
              id="default-language"
              value={settings.defaultLanguage}
              onChange={(e) =>
                updateSettings({
                  ...settings,
                  defaultLanguage: e.target.value as SummaryLanguage,
                })
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi (हिन्दी)</option>
            </select>
          </div>
        </div>

        <div className="space-y-4 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-900">
                Include Key Takeaways by Default
              </p>
              <p className="text-[11px] text-slate-500">
                Automatically extract key takeaways on every summary generation
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.defaultIncludeTakeaways}
              onChange={(e) =>
                updateSettings({
                  ...settings,
                  defaultIncludeTakeaways: e.target.checked,
                })
              }
              aria-label="Include Key Takeaways by Default"
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-900">
                Auto-Save Summary History
              </p>
              <p className="text-[11px] text-slate-500">
                Persist generated summaries on the backend server (/api/history) with local browser cache
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.autoSaveHistory}
              onChange={(e) =>
                updateSettings({
                  ...settings,
                  autoSaveHistory: e.target.checked,
                })
              }
              aria-label="Auto-Save Summary History"
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Saved History Storage
          </h2>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Currently storing {history.length} saved{' '}
            {history.length === 1 ? 'summary' : 'summaries'} via backend API storage.
          </p>
        </div>

        <button
          type="button"
          disabled={history.length === 0}
          onClick={clearAllHistory}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear All History</span>
        </button>
      </section>
    </div>
  );
}
