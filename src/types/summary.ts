export type SummaryLength = 'short' | 'medium' | 'detailed';
export type SummaryFormat = 'bullets' | 'paragraph';
export type SummaryLanguage = 'English' | 'Hindi';
export type SummarizationMode = 'ai' | 'demo';

export interface SummarizeOptions {
  length: SummaryLength;
  format: SummaryFormat;
  language: SummaryLanguage;
  includeTakeaways: boolean;
  title?: string;
}

export interface DocumentAnalytics {
  originalWordCount: number;
  summaryWordCount: number;
  reductionPercentage: number;
  originalReadingMinutes: number;
  summaryReadingMinutes: number;
  readingTimeSavedMinutes: number;
  characterCount: number;
  pageCount?: number;
}

export interface SummaryResult {
  id: string;
  documentTitle: string;
  sourceType: 'pdf' | 'docx' | 'txt' | 'text';
  fileName?: string;
  fileSizeBytes?: number;
  options: SummarizeOptions;
  mode: SummarizationMode;
  modeLabel: string;
  modelUsed: string;
  fallbackNotice?: string;
  centralTheme: string;
  summaryText: string;
  bulletPoints: string[];
  keyTakeaways: string[];
  chunkCount: number;
  analytics: DocumentAnalytics;
  generatedAt: string;
}

export interface BackendConfig {
  aiAvailable: boolean;
  mode: SummarizationMode;
  modeLabel: string;
  model: string;
  maxFileSizeBytes: number;
  supportedFormats: string[];
  supportedLanguages: SummaryLanguage[];
  summaryLengths: SummaryLength[];
  summaryFormats: SummaryFormat[];
}

export interface BackendHealth {
  status: string;
  service: string;
  mode: SummarizationMode;
  model: string;
  historyCount?: number;
  timestamp: string;
}

export interface HistoryEntry {
  id: string;
  documentTitle: string;
  sourceType: 'pdf' | 'docx' | 'txt' | 'text';
  fileName?: string;
  options: SummarizeOptions;
  mode: SummarizationMode;
  modeLabel: string;
  modelUsed: string;
  centralTheme: string;
  summaryText: string;
  bulletPoints: string[];
  keyTakeaways: string[];
  analytics: DocumentAnalytics;
  generatedAt: string;
}

export interface AppSettings {
  defaultLength: SummaryLength;
  defaultFormat: SummaryFormat;
  defaultLanguage: SummaryLanguage;
  defaultIncludeTakeaways: boolean;
  autoSaveHistory: boolean;
}
