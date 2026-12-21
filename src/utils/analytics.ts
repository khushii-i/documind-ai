import type { SummaryResult } from '../types/summary';

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function formatReadingMinutes(minutes: number): string {
  if (minutes <= 0) return '0 sec';
  if (minutes < 1) {
    const seconds = Math.max(1, Math.round(minutes * 60));
    return `${seconds} sec`;
  }
  const rounded = minutes >= 10 ? Math.round(minutes) : Number(minutes.toFixed(1));
  return `${rounded} min`;
}

export function formatTimestamp(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function buildDownloadableTxt(result: SummaryResult): string {
  const lines: string[] = [
    'DOCUMIND AI — SUMMARY REPORT',
    '============================================================',
    `Document Title : ${result.documentTitle}`,
    `Generated At   : ${formatTimestamp(result.generatedAt)}`,
    `Mode           : ${result.modeLabel} (${result.modelUsed})`,
    `Configuration  : ${result.options.length.toUpperCase()} · ${
      result.options.format === 'bullets' ? 'Bullet Points' : 'Paragraph'
    } · ${result.options.language}`,
    '',
    'CENTRAL THEME',
    '------------------------------------------------------------',
    result.centralTheme,
    '',
    'SUMMARY',
    '------------------------------------------------------------',
    result.summaryText,
  ];

  if (result.keyTakeaways.length > 0) {
    lines.push(
      '',
      'KEY TAKEAWAYS',
      '------------------------------------------------------------',
      ...result.keyTakeaways.map((item, idx) => `${idx + 1}. ${item}`)
    );
  }

  lines.push(
    '',
    'DOCUMENT ANALYTICS (200 WPM Benchmark)',
    '------------------------------------------------------------',
    `Original Word Count     : ${result.analytics.originalWordCount.toLocaleString()} words`,
    `Summary Word Count      : ${result.analytics.summaryWordCount.toLocaleString()} words`,
    `Content Reduction       : ${result.analytics.reductionPercentage}%`,
    `Reading Time Saved      : ${formatReadingMinutes(result.analytics.readingTimeSavedMinutes)}`,
    ''
  );

  return lines.join('\n');
}

export const SAMPLE_ACADEMIC_TEXT = `Artificial intelligence and natural language processing have transformed how researchers, legal professionals, and enterprise teams process high-volume textual information. Modern organizations generate vast repositories of technical specifications, peer-reviewed research papers, policy whitepapers, and financial filings every day. However, human reading bandwidth remains constrained, creating an acute information bottleneck where critical decisions are delayed because stakeholders cannot quickly synthesize multi-page documents.

Automated text summarization addresses this bottleneck through two primary paradigms: extractive summarization and abstractive summarization. Extractive approaches evaluate sentences using statistical and graph-based signals such as term frequency-inverse document frequency (TF-IDF), positional salience, and semantic centrality, selecting the highest-ranked original sentences verbatim. While extractive methods preserve factual phrasing reliably, they can produce disjointed transitions or redundant clauses across long texts.

In contrast, abstractive summarization leverages transformer-based large language models (LLMs) equipped with self-attention mechanisms to comprehend the global narrative of a document before generating concise, newly phrased prose. By encoding semantic relationships across paragraphs, abstractive engines consolidate overlapping arguments, resolve coreferences, and adapt output density to the reader's chosen format, length, and target language.

For documents exceeding a model's immediate context window or optimal reasoning span, production systems employ hierarchical chunking pipelines. In a map-reduce architecture, the source document is segmented along paragraph boundaries into coherent chunks, each chunk is condensed into dense intermediate notes, and a final synthesis pass merges those notes into a unified summary. Paired with deterministic validation, temporary file cleanup, and automated analytics such as compression ratio and reading-time savings at 200 words per minute, intelligent document summarizers deliver measurable productivity gains across academic and enterprise workflows.`;
