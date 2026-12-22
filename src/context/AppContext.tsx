import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearRemoteHistory,
  deleteRemoteHistoryItem,
  fetchBackendConfig,
  fetchSummaryHistory,
} from '../services/api';
import type {
  AppSettings,
  BackendConfig,
  HistoryEntry,
  SummaryResult,
} from '../types/summary';
import {
  clearSummaryHistory,
  DEFAULT_APP_SETTINGS,
  deleteHistoryEntry,
  historyEntryToSummaryResult,
  loadAppSettings,
  loadSummaryHistory,
  replaceSummaryHistory,
  saveAppSettings,
  saveSummaryToHistory,
} from '../utils/storage';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  variant: ToastVariant;
}

interface AppContextValue {
  backendConfig: BackendConfig | null;
  configLoading: boolean;
  refreshBackendConfig: () => Promise<void>;
  history: HistoryEntry[];
  addHistoryItem: (result: SummaryResult) => void;
  removeHistoryItem: (id: string) => void;
  clearAllHistory: () => void;
  activeSummary: SummaryResult | null;
  setActiveSummary: (summary: SummaryResult | null) => void;
  openHistoryEntry: (entry: HistoryEntry) => void;
  settings: AppSettings;
  updateSettings: (next: AppSettings) => void;
  toasts: ToastItem[];
  showToast: (title: string, variant?: ToastVariant, message?: string) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [backendConfig, setBackendConfig] = useState<BackendConfig | null>(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadSummaryHistory());
  const [activeSummary, setActiveSummary] = useState<SummaryResult | null>(null);
  const [settings, setSettings] = useState<AppSettings>(() => loadAppSettings());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, variant: ToastVariant = 'info', message?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, variant }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const refreshBackendConfig = useCallback(async () => {
    setConfigLoading(true);
    try {
      const config = await fetchBackendConfig();
      setBackendConfig(config);
    } catch {
      setBackendConfig(null);
    } finally {
      setConfigLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshBackendConfig();
    fetchSummaryHistory()
      .then((remoteItems) => {
        setHistory(replaceSummaryHistory(remoteItems));
      })
      .catch(() => {
        // Keep cached localStorage history if backend is temporarily unreachable
      });
  }, [refreshBackendConfig]);

  const addHistoryItem = useCallback(
    (result: SummaryResult) => {
      if (!settings.autoSaveHistory) return;
      const updated = saveSummaryToHistory(result);
      setHistory(updated);
    },
    [settings.autoSaveHistory]
  );

  const removeHistoryItem = useCallback(
    (id: string) => {
      const updated = deleteHistoryEntry(id);
      setHistory(updated);
      void deleteRemoteHistoryItem(id)
        .then((remoteItems) => {
          setHistory(replaceSummaryHistory(remoteItems));
        })
        .catch(() => {
          // Local cache already updated
        });
      showToast('Summary removed from history', 'info');
    },
    [showToast]
  );

  const clearAllHistory = useCallback(() => {
    const updated = clearSummaryHistory();
    setHistory(updated);
    void clearRemoteHistory()
      .then((remoteItems) => {
        setHistory(replaceSummaryHistory(remoteItems));
      })
      .catch(() => {
        // Local cache already cleared
      });
    showToast('Summary history cleared', 'info');
  }, [showToast]);

  const openHistoryEntry = useCallback((entry: HistoryEntry) => {
    setActiveSummary(historyEntryToSummaryResult(entry));
  }, []);

  const updateSettings = useCallback(
    (next: AppSettings) => {
      setSettings(next);
      saveAppSettings(next);
      showToast('Preferences saved', 'success');
    },
    [showToast]
  );

  return (
    <AppContext.Provider
      value={{
        backendConfig,
        configLoading,
        refreshBackendConfig,
        history,
        addHistoryItem,
        removeHistoryItem,
        clearAllHistory,
        activeSummary,
        setActiveSummary,
        openHistoryEntry,
        settings: settings ?? DEFAULT_APP_SETTINGS,
        updateSettings,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}
