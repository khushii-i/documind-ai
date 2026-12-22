import axios from 'axios';
import type {
  BackendConfig,
  BackendHealth,
  HistoryEntry,
  SummarizeOptions,
  SummaryResult,
} from '../types/summary';

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 120000,
});

export interface SummarizePayload {
  file?: File | null;
  text?: string;
  options: SummarizeOptions;
  saveHistory?: boolean;
}

export function extractApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const serverMessage = (error.response?.data as { error?: string } | undefined)?.error;
    if (serverMessage) return serverMessage;
    if (error.code === 'ECONNABORTED') {
      return 'The summarization request timed out. Try a shorter document or retry shortly.';
    }
    if (!error.response) {
      return 'Unable to reach the DocuMind AI backend service. Please verify the server is running.';
    }
    return `Request failed with status ${error.response.status}.`;
  }
  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred while generating the summary.';
}

export async function fetchBackendHealth(): Promise<BackendHealth> {
  const response = await apiClient.get<BackendHealth>('/health');
  return response.data;
}

export async function fetchBackendConfig(): Promise<BackendConfig> {
  const response = await apiClient.get<BackendConfig>('/config');
  return response.data;
}

export async function requestDocumentSummary(
  payload: SummarizePayload
): Promise<SummaryResult> {
  let response;

  if (payload.file) {
    const formData = new FormData();
    formData.append('file', payload.file);
    formData.append('length', payload.options.length);
    formData.append('format', payload.options.format);
    formData.append('language', payload.options.language);
    formData.append('includeTakeaways', String(payload.options.includeTakeaways));
    formData.append('saveHistory', String(payload.saveHistory ?? true));
    if (payload.options.title) {
      formData.append('title', payload.options.title);
    }

    // Never manually override Content-Type for FormData so the browser appends the boundary parameter.
    response = await apiClient.post<{
      success: boolean;
      data: SummaryResult;
      error?: string;
    }>('/summarize', formData);
  } else {
    response = await apiClient.post<{
      success: boolean;
      data: SummaryResult;
      error?: string;
    }>('/summarize', {
      text: payload.text ?? '',
      length: payload.options.length,
      format: payload.options.format,
      language: payload.options.language,
      includeTakeaways: payload.options.includeTakeaways,
      title: payload.options.title,
      saveHistory: payload.saveHistory ?? true,
    });
  }

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.error || 'Failed to generate summary.');
  }

  return response.data.data;
}

export async function fetchSummaryHistory(): Promise<HistoryEntry[]> {
  const response = await apiClient.get<{
    success: boolean;
    data: HistoryEntry[];
  }>('/history');
  return Array.isArray(response.data?.data) ? response.data.data : [];
}

export async function deleteRemoteHistoryItem(id: string): Promise<HistoryEntry[]> {
  const response = await apiClient.delete<{
    success: boolean;
    data: HistoryEntry[];
  }>(`/history/${encodeURIComponent(id)}`);
  return Array.isArray(response.data?.data) ? response.data.data : [];
}

export async function clearRemoteHistory(): Promise<HistoryEntry[]> {
  const response = await apiClient.delete<{
    success: boolean;
    data: HistoryEntry[];
  }>('/history');
  return Array.isArray(response.data?.data) ? response.data.data : [];
}
