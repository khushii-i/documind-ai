import fs from 'node:fs/promises';
import path from 'node:path';
import type { HistoryEntry, SummaryResult } from '../types/summary.ts';

export const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
export const HISTORY_FILE = path.join(DATA_DIR, 'history.json');
const MAX_HISTORY_ITEMS = 100;

let writeChain: Promise<void> = Promise.resolve();

export async function ensureHistoryStore(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(HISTORY_FILE);
  } catch {
    await fs.writeFile(HISTORY_FILE, '[]\n', 'utf-8');
  }
}

export function resultToHistoryEntry(result: SummaryResult): HistoryEntry {
  return {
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
}

async function readHistoryFile(): Promise<HistoryEntry[]> {
  await ensureHistoryStore();
  try {
    const raw = await fs.readFile(HISTORY_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

async function writeHistoryFile(items: HistoryEntry[]): Promise<void> {
  await ensureHistoryStore();
  const tempPath = `${HISTORY_FILE}.tmp`;
  await fs.writeFile(tempPath, `${JSON.stringify(items, null, 2)}\n`, 'utf-8');
  await fs.rename(tempPath, HISTORY_FILE);
}

function serializeWrite<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeChain.then(fn, fn);
  writeChain = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export async function listHistory(): Promise<HistoryEntry[]> {
  return readHistoryFile();
}

export async function saveHistoryEntry(entry: HistoryEntry): Promise<HistoryEntry[]> {
  return serializeWrite(async () => {
    const current = await readHistoryFile();
    const updated = [entry, ...current.filter((item) => item.id !== entry.id)].slice(
      0,
      MAX_HISTORY_ITEMS
    );
    await writeHistoryFile(updated);
    return updated;
  });
}

export async function deleteHistoryById(
  id: string
): Promise<{ deleted: boolean; items: HistoryEntry[] }> {
  return serializeWrite(async () => {
    const current = await readHistoryFile();
    const updated = current.filter((item) => item.id !== id);
    const deleted = updated.length !== current.length;
    if (deleted) {
      await writeHistoryFile(updated);
    }
    return { deleted, items: updated };
  });
}

export async function clearAllHistoryEntries(): Promise<HistoryEntry[]> {
  return serializeWrite(async () => {
    await writeHistoryFile([]);
    return [];
  });
}
