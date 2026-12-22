import type { AppSettings, HistoryEntry, SummaryResult } from '../types/summary';

const HISTORY_STORAGE_KEY = 'documind_history_v1';
const SETTINGS_STORAGE_KEY = 'documind_settings_v1';
const MAX_HISTORY_ITEMS = 40;

export const DEFAULT_APP_SETTINGS: AppSettings = {
  defaultLength: 'medium',
  defaultFormat: 'bullets',
  defaultLanguage: 'English',
  defaultIncludeTakeaways: true,
  autoSaveHistory: true,
};

/**
 * Modular local storage adapter. Kept behind clean functions so an external
 * database API (e.g., MongoDB / REST persistence) can replace it without
 * modifying UI components.
 */
export function loadSummaryHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveSummaryToHistory(result: SummaryResult): HistoryEntry[] {
  const entry: HistoryEntry = {
    id: result.id,
    documentTitle: result.documentTitle,
    sourceType: result.sourceType,
    fileName: result.fileName,
    options: result.options,
    mode: result.mode,
    modeLabel: result.modeLabel,
    modelUsed: result.modelUsed,
    centralTheme: result.centralTheme,
    summaryText: result.summaryText,
    bulletPoints: result.bulletPoints,
    keyTakeaways: result.keyTakeaways,
    analytics: result.analytics,
    generatedAt: result.generatedAt,
  };

  const current = loadSummaryHistory().filter((item) => item.id !== entry.id);
  const updated = [entry, ...current].slice(0, MAX_HISTORY_ITEMS);

  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // If localStorage quota is full, trim oldest half and retry once
    try {
      const trimmed = updated.slice(0, 15);
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
      return trimmed;
    } catch {
      return current;
    }
  }

  return updated;
}

export function deleteHistoryEntry(id: string): HistoryEntry[] {
  const updated = loadSummaryHistory().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage write error
  }
  return updated;
}

export function clearSummaryHistory(): HistoryEntry[] {
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage removal error
  }
  return [];
}

export function replaceSummaryHistory(items: HistoryEntry[]): HistoryEntry[] {
  const next = items.slice(0, MAX_HISTORY_ITEMS);
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage write error
  }
  return next;
}

export function loadAppSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_APP_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_APP_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export function saveAppSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage write error
  }
}

export function historyEntryToSummaryResult(entry: HistoryEntry): SummaryResult {
  return {
    id: entry.id,
    documentTitle: entry.documentTitle,
    sourceType: entry.sourceType,
    fileName: entry.fileName,
    options: entry.options,
    mode: entry.mode,
    modeLabel: entry.modeLabel,
    modelUsed: entry.modelUsed,
    centralTheme: entry.centralTheme,
    summaryText: entry.summaryText,
    bulletPoints: entry.bulletPoints,
    keyTakeaways: entry.keyTakeaways,
    chunkCount: 1,
    analytics: entry.analytics,
    generatedAt: entry.generatedAt,
  };
}
