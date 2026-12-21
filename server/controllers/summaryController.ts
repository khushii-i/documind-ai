import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import {
  computeDocumentAnalytics,
  DocumentValidationError,
  extractTextFromFile,
  validateMeaningfulText,
} from '../services/documentParser.ts';
import {
  GEMINI_MODEL,
  GeminiServiceError,
  isGeminiConfigured,
  summarizeWithGemini,
} from '../services/geminiService.ts';
import { generateMockSummary } from '../services/mockSummaryService.ts';
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE_BYTES } from '../middleware/upload.ts';
import type {
  SummarizeOptions,
  SummaryFormat,
  SummaryLanguage,
  SummaryLength,
  SummaryResult,
} from '../types/summary.ts';

function parseOptions(body: Record<string, unknown>): SummarizeOptions {
  const rawLength = String(body.length ?? 'medium').toLowerCase();
  const length: SummaryLength =
    rawLength === 'short' || rawLength === 'detailed' ? rawLength : 'medium';

  const rawFormat = String(body.format ?? 'bullets').toLowerCase();
  const format: SummaryFormat = rawFormat === 'paragraph' ? 'paragraph' : 'bullets';

  const rawLanguage = String(body.language ?? 'English').toLowerCase();
  const language: SummaryLanguage = rawLanguage === 'hindi' ? 'Hindi' : 'English';

  const rawTakeaways = body.includeTakeaways;
  const includeTakeaways =
    rawTakeaways === true ||
    rawTakeaways === 'true' ||
    rawTakeaways === '1' ||
    rawTakeaways === 'on';

  const title = typeof body.title === 'string' ? body.title.trim() : undefined;

  return {
    length,
    format,
    language,
    includeTakeaways,
    title,
  };
}

export function handleHealth(_req: Request, res: Response): void {
  const aiAvailable = isGeminiConfigured();
  res.json({
    status: 'ok',
    service: 'DocuMind AI Backend',
    mode: aiAvailable ? 'ai' : 'demo',
    model: aiAvailable ? GEMINI_MODEL : 'extractive-fallback',
    timestamp: new Date().toISOString(),
  });
}

export function handleConfig(_req: Request, res: Response): void {
  const aiAvailable = isGeminiConfigured();
  res.json({
    aiAvailable,
    mode: aiAvailable ? 'ai' : 'demo',
    modeLabel: aiAvailable
      ? 'Gemini AI Connected'
      : 'Demo Mode – AI API Not Connected',
    model: aiAvailable ? GEMINI_MODEL : 'Extractive NLP Fallback',
    maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
    supportedFormats: Array.from(ALLOWED_EXTENSIONS),
    supportedLanguages: ['English', 'Hindi'],
    summaryLengths: ['short', 'medium', 'detailed'],
    summaryFormats: ['bullets', 'paragraph'],
  });
}

export async function handleSummarize(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const uploadedFile = req.file;
  const tempFilePath = uploadedFile?.path;

  try {
    const options = parseOptions((req.body ?? {}) as Record<string, unknown>);
    const pastedText = typeof req.body?.text === 'string' ? req.body.text : '';

    if (uploadedFile && pastedText.trim()) {
      throw new DocumentValidationError(
        'Please provide either an uploaded document OR pasted text, not both.'
      );
    }

    if (!uploadedFile && !pastedText.trim()) {
      throw new DocumentValidationError(
        'No document or text provided. Please upload a PDF, DOCX, or TXT file, or paste text to summarize.'
      );
    }

    let extractedText: string;
    let sourceType: SummaryResult['sourceType'] = 'text';
    let pageCount: number | undefined;
    let documentTitle: string;

    if (uploadedFile) {
      const parsed = await extractTextFromFile(
        uploadedFile.path,
        uploadedFile.originalname
      );
      extractedText = parsed.text;
      sourceType = parsed.sourceType;
      pageCount = parsed.pageCount;
      const baseName = path.basename(
        uploadedFile.originalname,
        path.extname(uploadedFile.originalname)
      );
      documentTitle = options.title || baseName || uploadedFile.originalname;
    } else {
      extractedText = validateMeaningfulText(pastedText);
      const firstLine = extractedText.split('\n')[0]?.slice(0, 64).trim() ?? '';
      documentTitle =
        options.title ||
        (firstLine.length > 8 ? `${firstLine}${firstLine.length >= 64 ? '…' : ''}` : 'Pasted Text Document');
    }

    const aiConfigured = isGeminiConfigured();
    let mode: SummaryResult['mode'] = aiConfigured ? 'ai' : 'demo';
    let modeLabel = aiConfigured
      ? 'Gemini AI Connected'
      : 'Demo Mode – AI API Not Connected';
    let modelUsed = aiConfigured ? GEMINI_MODEL : 'Extractive NLP Engine';
    let fallbackNotice: string | undefined;
    let payload;

    if (aiConfigured) {
      try {
        payload = await summarizeWithGemini(extractedText, options);
        if (payload.modelUsed) {
          modelUsed = payload.modelUsed;
        }
      } catch (err) {
        const geminiErr =
          err instanceof GeminiServiceError
            ? err
            : new GeminiServiceError('Gemini AI request could not be completed.');

        // Controlled fallback with transparent user notification
        mode = 'demo';
        modeLabel = 'Demo Mode – AI API Not Connected';
        modelUsed = 'Extractive NLP Fallback';
        fallbackNotice = `${geminiErr.message} Displaying an extractive Demo Mode summary as a controlled fallback.`;
        payload = generateMockSummary(extractedText, options);
      }
    } else {
      payload = generateMockSummary(extractedText, options);
    }

    const analytics = computeDocumentAnalytics(
      extractedText,
      payload.summaryText,
      pageCount
    );

    const result: SummaryResult = {
      id: crypto.randomUUID(),
      documentTitle,
      sourceType,
      fileName: uploadedFile?.originalname,
      fileSizeBytes: uploadedFile?.size,
      options,
      mode,
      modeLabel,
      modelUsed,
      fallbackNotice,
      centralTheme: payload.centralTheme,
      summaryText: payload.summaryText,
      bulletPoints: payload.bulletPoints,
      keyTakeaways: payload.keyTakeaways,
      chunkCount: payload.chunkCount,
      analytics,
      generatedAt: new Date().toISOString(),
    };

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  } finally {
    if (tempFilePath) {
      await fs.unlink(tempFilePath).catch(() => {});
    }
  }
}
