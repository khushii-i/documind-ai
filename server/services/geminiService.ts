import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { GeneratedSummaryPayload, SummarizeOptions } from '../types/summary.ts';
import { countWords } from './documentParser.ts';

export const GEMINI_MODEL = 'gemini-4-hydrogen';
export const FALLBACK_GEMINI_MODEL = 'gemini-3.1-flash-lite';
const CHUNK_CHAR_LIMIT = 18000;
const SINGLE_PASS_CHAR_LIMIT = 24000;
const GEMINI_TIMEOUT_MS = 12000;

export class GeminiServiceError extends Error {
  code: 'MISSING_KEY' | 'INVALID_KEY' | 'RATE_LIMIT' | 'NETWORK' | 'EMPTY_RESPONSE' | 'UNKNOWN';

  constructor(
    message: string,
    code: GeminiServiceError['code'] = 'UNKNOWN'
  ) {
    super(message);
    this.name = 'GeminiServiceError';
    this.code = code;
  }
}

export function isGeminiConfigured(): boolean {
  const key = (process.env.GEMINI_API_KEY ?? '').trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function createGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY ?? '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new GeminiServiceError('Gemini API key is not configured.', 'MISSING_KEY');
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractReadableErrorMessage(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as { error?: { message?: string }; message?: string };
      if (parsed?.error?.message) return parsed.error.message;
      if (parsed?.message) return parsed.message;
    } catch {
      // Ignore JSON parse failure
    }
  }
  return trimmed;
}

function classifyGeminiError(error: unknown): GeminiServiceError {
  if (error instanceof GeminiServiceError) return error;

  const rawMessage = error instanceof Error ? error.message : String(error);
  const readableMessage = extractReadableErrorMessage(rawMessage);
  const lower = readableMessage.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('401') || lower.includes('403') || lower.includes('api key not valid')) {
    return new GeminiServiceError(
      'The configured Gemini API key was rejected or lacks permissions.',
      'INVALID_KEY'
    );
  }

  if (
    lower.includes('resource_exhausted') ||
    lower.includes('429') ||
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  ) {
    return new GeminiServiceError(
      'Gemini AI service is temporarily experiencing high demand.',
      'RATE_LIMIT'
    );
  }

  if (lower.includes('fetch') || lower.includes('network') || lower.includes('timeout') || lower.includes('econnreset') || lower.includes('enotfound')) {
    return new GeminiServiceError(
      'Network connectivity issue or timeout while reaching Gemini API.',
      'NETWORK'
    );
  }

  return new GeminiServiceError(
    readableMessage || 'Unexpected error during Gemini AI summarization.',
    'UNKNOWN'
  );
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs = GEMINI_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(
            new GeminiServiceError(
              'Gemini AI request timed out before completion.',
              'NETWORK'
            )
          );
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Splits large documents into coherent chunks along paragraph and sentence boundaries.
 */
export function splitTextIntoChunks(text: string, maxChars = CHUNK_CHAR_LIMIT): string[] {
  if (text.length <= maxChars) return [text];

  const paragraphs = text.split(/\n{2,}/);
  const chunks: string[] = [];
  let currentChunk = '';

  for (const para of paragraphs) {
    if (para.length > maxChars) {
      if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
        currentChunk = '';
      }
      const sentences = para.match(/[^.!?।]+[.!?।]*\s*/g) ?? [para];
      for (const sentence of sentences) {
        if ((currentChunk + sentence).length > maxChars && currentChunk.trim()) {
          chunks.push(currentChunk.trim());
          currentChunk = sentence;
        } else {
          currentChunk += sentence;
        }
      }
      continue;
    }

    const candidate = currentChunk ? `${currentChunk}\n\n${para}` : para;
    if (candidate.length > maxChars && currentChunk.trim()) {
      chunks.push(currentChunk.trim());
      currentChunk = para;
    } else {
      currentChunk = candidate;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

function getLengthGuidance(length: SummarizeOptions['length'], originalWordCount: number): string {
  const ratioMap = {
    short: { range: '20–25%', factor: 0.22, minWords: 45, maxWords: 220 },
    medium: { range: '35–45%', factor: 0.40, minWords: 90, maxWords: 450 },
    detailed: { range: '55–65%', factor: 0.60, minWords: 140, maxWords: 750 },
  };

  const target = ratioMap[length];
  const estimatedWords = Math.max(
    target.minWords,
    Math.min(target.maxWords, Math.round(originalWordCount * target.factor))
  );

  return `Length Tier: ${length.toUpperCase()} (target approximately ${target.range} of the original information density, roughly ${estimatedWords} words). Preserve essential facts and avoid filler.`;
}

function buildSystemInstruction(options: SummarizeOptions, originalWordCount: number): string {
  const lengthGuidance = getLengthGuidance(options.length, originalWordCount);
  const formatInstruction =
    options.format === 'bullets'
      ? 'Primary Format: BULLET POINTS. Populate "bulletPoints" with clear, concise, self-contained abstractive bullet points (no leading bullet symbols like "-" or "*") and also join them cleanly with newline bullets in "summaryText".'
      : 'Primary Format: PARAGRAPH. Populate "summaryText" with cohesive, well-structured paragraphs using natural transitions, and keep "bulletPoints" as an empty array.';

  const takeawaysInstruction = options.includeTakeaways
    ? 'Key Takeaways: ENABLED. Extract 3 to 5 crisp, actionable or high-value key takeaways in "keyTakeaways" written in the requested language.'
    : 'Key Takeaways: DISABLED. Return an empty array [] for "keyTakeaways".';

  const languageInstruction =
    options.language === 'Hindi'
      ? 'Output Language: HINDI (Devanagari script, हिंदी). All output fields ("centralTheme", "summaryText", "bulletPoints", "keyTakeaways") must be written in natural, accurate Hindi.'
      : 'Output Language: ENGLISH. All output fields must be written in clear, professional English.';

  return [
    'You are DocuMind AI, an expert abstractive document summarization engine.',
    'Follow these strict summarization principles:',
    '1. Read and understand the complete document before synthesizing.',
    '2. Identify the central theme and primary purpose.',
    '3. Extract key arguments, evidence, findings, and conclusions.',
    '4. Eliminate repetition, anecdotes, and irrelevant filler.',
    '5. Preserve original meaning and strict factual accuracy.',
    '6. Never invent facts, numbers, or claims absent from the source text.',
    '7. Write true abstractive synthesis in fresh, clear prose rather than copying raw source sentences verbatim.',
    `8. ${lengthGuidance}`,
    `9. ${formatInstruction}`,
    `10. ${languageInstruction}`,
    `11. ${takeawaysInstruction}`,
  ].join('\n');
}

async function generateWithModelFallback(
  ai: GoogleGenAI,
  contents: string,
  configBuilder: (modelName: string) => Record<string, unknown>
): Promise<{ text: string; modelUsed: string }> {
  const modelsToTry = [GEMINI_MODEL, FALLBACK_GEMINI_MODEL];
  let lastError: unknown;

  for (const modelName of modelsToTry) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: modelName,
          contents,
          config: configBuilder(modelName),
        })
      );
      const text = (response.text ?? '').trim();
      if (!text) {
        throw new GeminiServiceError('Gemini returned an empty response.', 'EMPTY_RESPONSE');
      }
      return { text, modelUsed: modelName };
    } catch (error) {
      lastError = error;
      const classified = classifyGeminiError(error);
      if (classified.code === 'INVALID_KEY' || classified.code === 'MISSING_KEY') {
        throw classified;
      }
    }
  }

  throw classifyGeminiError(lastError);
}

async function summarizeChunkIntermediate(
  ai: GoogleGenAI,
  chunkText: string,
  chunkIndex: number,
  totalChunks: number
): Promise<string> {
  const { text } = await generateWithModelFallback(
    ai,
    `Summarize section ${chunkIndex + 1} of ${totalChunks} from a larger document. Capture all core claims, entities, metrics, findings, and conclusions faithfully without fabricating any details.\n\nSECTION TEXT:\n${chunkText}`,
    (modelName) => ({
      ...(modelName === GEMINI_MODEL
        ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
        : {}),
      systemInstruction:
        'You produce dense, factual intermediate notes from document segments so a final synthesis pass can create a unified abstractive summary.',
    })
  );

  return text;
}

/**
 * Generates an abstractive summary using Google Gemini (`gemini-4-hydrogen` with automatic
 * `gemini-3.1-flash-lite` resilience), applying a map-reduce chunking pipeline for large documents.
 */
export async function summarizeWithGemini(
  text: string,
  options: SummarizeOptions
): Promise<GeneratedSummaryPayload> {
  const ai = createGeminiClient();
  const originalWordCount = countWords(text);

  let synthesisSource = text;
  let chunkCount = 1;

  if (text.length > SINGLE_PASS_CHAR_LIMIT) {
    const chunks = splitTextIntoChunks(text, CHUNK_CHAR_LIMIT);
    chunkCount = chunks.length;

    const intermediateSummaries: string[] = [];
    const CONCURRENCY = 3;
    for (let i = 0; i < chunks.length; i += CONCURRENCY) {
      const batch = chunks.slice(i, i + CONCURRENCY);
      const batchResults = await Promise.all(
        batch.map((chunk, offset) =>
          summarizeChunkIntermediate(ai, chunk, i + offset, chunks.length).then(
            (partSummary) => `Section ${i + offset + 1}:\n${partSummary}`
          )
        )
      );
      intermediateSummaries.push(...batchResults);
    }

    synthesisSource = intermediateSummaries.join('\n\n');
  }

  const systemInstruction = buildSystemInstruction(options, originalWordCount);
  const userPrompt =
    chunkCount > 1
      ? `Synthesize the following ${chunkCount} section summaries into one unified, non-repetitive abstractive summary:\n\n${synthesisSource}`
      : `Generate a structured abstractive summary of the following document:\n\n${synthesisSource}`;

  const { text: rawJson, modelUsed } = await generateWithModelFallback(
    ai,
    userPrompt,
    (modelName) => ({
      ...(modelName === GEMINI_MODEL
        ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
        : {}),
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          centralTheme: {
            type: Type.STRING,
            description: 'A single concise sentence describing the core theme of the document.',
          },
          summaryText: {
            type: Type.STRING,
            description:
              'The complete formatted summary prose (or bulleted text if Bullet Points format was requested).',
          },
          bulletPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'List of concise abstractive bullet points when Bullet Points format is selected; otherwise empty array.',
          },
          keyTakeaways: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              '3 to 5 key takeaways when Key Takeaways are enabled; otherwise empty array.',
          },
        },
        required: ['centralTheme', 'summaryText', 'bulletPoints', 'keyTakeaways'],
      },
    })
  );

  let parsed: {
    centralTheme?: string;
    summaryText?: string;
    bulletPoints?: string[];
    keyTakeaways?: string[];
  };

  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new GeminiServiceError('Failed to parse structured JSON response from Gemini.', 'EMPTY_RESPONSE');
  }

  const bulletPoints = Array.isArray(parsed.bulletPoints)
    ? parsed.bulletPoints.map((b) => String(b).replace(/^[-•*]\s*/, '').trim()).filter(Boolean)
    : [];

  let summaryText = (parsed.summaryText ?? '').trim();
  if (options.format === 'bullets' && bulletPoints.length > 0) {
    summaryText = bulletPoints.map((point) => `• ${point}`).join('\n');
  } else if (options.format === 'paragraph' && !summaryText && bulletPoints.length > 0) {
    summaryText = bulletPoints.join(' ');
  }

  if (!summaryText) {
    throw new GeminiServiceError('Gemini response did not contain summary content.', 'EMPTY_RESPONSE');
  }

  const keyTakeaways = options.includeTakeaways && Array.isArray(parsed.keyTakeaways)
    ? parsed.keyTakeaways.map((k) => String(k).replace(/^[-•*]\s*/, '').trim()).filter(Boolean)
    : [];

  return {
    centralTheme: (parsed.centralTheme ?? '').trim() || 'Document Summary',
    summaryText,
    bulletPoints: options.format === 'bullets' ? bulletPoints : [],
    keyTakeaways,
    chunkCount,
    modelUsed,
  };
}
