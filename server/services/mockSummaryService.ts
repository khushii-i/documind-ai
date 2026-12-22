import type { GeneratedSummaryPayload, SummarizeOptions } from '../types/summary.ts';
import { countWords } from './documentParser.ts';

const STOP_WORDS = new Set([
  'the', 'is', 'in', 'at', 'of', 'on', 'and', 'a', 'to', 'for', 'with', 'that',
  'this', 'as', 'by', 'from', 'or', 'an', 'be', 'are', 'was', 'were', 'been',
  'it', 'its', 'which', 'but', 'not', 'have', 'has', 'had', 'can', 'will', 'would',
  'should', 'could', 'also', 'more', 'most', 'such', 'than', 'then', 'into', 'about',
  'over', 'after', 'before', 'between', 'during', 'through', 'while', 'where', 'when',
  'their', 'there', 'they', 'them', 'these', 'those', 'what', 'who', 'how', 'all',
  'any', 'both', 'each', 'few', 'other', 'some', 'only', 'own', 'same', 'so', 'too',
  'very', 'just', 'may', 'might', 'must', 'being', 'does', 'did', 'do', 'we', 'our',
  'you', 'your', 'he', 'she', 'his', 'her',
]);

interface ScoredSentence {
  index: number;
  text: string;
  wordCount: number;
  score: number;
}

function splitIntoSentences(text: string): string[] {
  const normalized = text.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
  const raw = normalized.match(/[^.!?।]+[.!?।]+/g) ?? [normalized];
  return raw
    .map((s) => s.trim())
    .filter((s) => s.length >= 20 && countWords(s) >= 4);
}

function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

function scoreSentences(sentences: string[]): ScoredSentence[] {
  const termFreq = new Map<string, number>();

  for (const sentence of sentences) {
    for (const token of tokenizeWords(sentence)) {
      termFreq.set(token, (termFreq.get(token) ?? 0) + 1);
    }
  }

  const maxFreq = Math.max(1, ...termFreq.values());

  return sentences.map((sentence, index) => {
    const tokens = tokenizeWords(sentence);
    const wordCount = countWords(sentence);

    if (tokens.length === 0) {
      return { index, text: sentence, wordCount, score: 0 };
    }

    const tfScore =
      tokens.reduce((acc, token) => acc + (termFreq.get(token) ?? 0) / maxFreq, 0) /
      Math.sqrt(tokens.length);

    // Position boost for opening thesis and concluding synthesis sentences
    const positionRatio = sentences.length > 1 ? index / (sentences.length - 1) : 0;
    const positionBoost = positionRatio <= 0.15 ? 1.25 : positionRatio >= 0.85 ? 1.15 : 1.0;

    // Slight preference for informative medium-length sentences (12-32 words)
    const lengthBoost = wordCount >= 10 && wordCount <= 36 ? 1.1 : 0.9;

    return {
      index,
      text: sentence,
      wordCount,
      score: tfScore * positionBoost * lengthBoost,
    };
  });
}

/**
 * Generates an extractive NLP summary when Gemini API key is unavailable.
 * Uses term-frequency weighting, positional salience, and target word budgets.
 */
export function generateMockSummary(
  text: string,
  options: SummarizeOptions
): GeneratedSummaryPayload {
  const sentences = splitIntoSentences(text);
  const originalWordCount = countWords(text);

  const ratioMap = {
    short: 0.23,
    medium: 0.40,
    detailed: 0.60,
  };

  const minSentences = sentences.length >= 5 ? 2 : 1;
  const targetWords = Math.max(12, Math.round(originalWordCount * ratioMap[options.length]));

  if (sentences.length <= 1) {
    const fallbackText = text.trim();
    const bullets = sentences.length > 0 ? sentences : [fallbackText];
    return {
      centralTheme: bullets[0] ?? 'Extracted Document Overview',
      summaryText:
        options.format === 'bullets'
          ? bullets.map((b) => `• ${b}`).join('\n')
          : bullets.join(' '),
      bulletPoints: options.format === 'bullets' ? bullets : [],
      keyTakeaways: options.includeTakeaways ? bullets.slice(0, 3) : [],
      chunkCount: 1,
    };
  }

  const scored = scoreSentences(sentences);
  const ranked = [...scored].sort((a, b) => b.score - a.score);

  const selected: ScoredSentence[] = [];
  let accumulatedWords = 0;

  for (const candidate of ranked) {
    if (accumulatedWords >= targetWords && selected.length >= minSentences) break;
    selected.push(candidate);
    accumulatedWords += candidate.wordCount;
  }

  // Restore original narrative order for coherence
  selected.sort((a, b) => a.index - b.index);

  const selectedTexts = selected.map((s) => s.text);
  const centralTheme =
    ranked[0]?.text ?? selectedTexts[0] ?? 'Extracted Document Highlights';

  const hindiNoticePrefix =
    options.language === 'Hindi'
      ? 'स्थानीय NLP नोट: हिंदी अनुवाद के लिए .env में GEMINI_API_KEY जोड़ें; नीचे मूल दस्तावेज़ के मुख्य बिंदु हैं।\n\n'
      : '';

  const bulletPoints =
    options.format === 'bullets' ? selectedTexts : [];

  const summaryBody =
    options.format === 'bullets'
      ? selectedTexts.map((s) => `• ${s}`).join('\n')
      : selectedTexts.join(' ');

  const keyTakeaways = options.includeTakeaways
    ? ranked
        .slice(0, Math.min(4, ranked.length))
        .sort((a, b) => a.index - b.index)
        .map((s) => s.text)
    : [];

  return {
    centralTheme,
    summaryText: `${hindiNoticePrefix}${summaryBody}`.trim(),
    bulletPoints,
    keyTakeaways,
    chunkCount: 1,
  };
}
