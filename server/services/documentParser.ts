import fs from 'node:fs/promises';
import path from 'node:path';
import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';
import type { DocumentAnalytics } from '../types/summary.ts';

export interface ParsedDocument {
  text: string;
  sourceType: 'pdf' | 'docx' | 'txt';
  pageCount?: number;
}

export class DocumentValidationError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'DocumentValidationError';
    this.statusCode = statusCode;
  }
}

/**
 * Normalizes extracted text by removing control characters,
 * collapsing excessive spaces, and preserving readable paragraph breaks.
 */
export function cleanExtractedText(raw: string): string {
  return raw
    .replace(/^\uFEFF/, '')
    .replace(/\u0000/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/\n*--\s*\d+\s+of\s+\d+\s*--\n*/g, '\n\n')
    .replace(/[ \t\f\v]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Counts words across Latin and Devanagari scripts cleanly.
 */
export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/**
 * Validates that extracted or pasted text contains enough meaningful words
 * to summarize cleanly.
 */
export function validateMeaningfulText(rawText: string): string {
  const cleaned = cleanExtractedText(rawText);
  if (!cleaned) {
    throw new DocumentValidationError(
      'The document appears to be empty or contains no extractable text (for example, a scanned image-only PDF).'
    );
  }

  const wordCount = countWords(cleaned);
  if (wordCount < 15) {
    throw new DocumentValidationError(
      `Document content is too short (${wordCount} words). Please provide at least 15 words of meaningful text to generate a summary.`
    );
  }

  return cleaned;
}

/**
 * Extracts and cleans text from an uploaded PDF, DOCX, or TXT file.
 */
export async function extractTextFromFile(
  filePath: string,
  originalName: string
): Promise<ParsedDocument> {
  const ext = path.extname(originalName).toLowerCase();
  const buffer = await fs.readFile(filePath);

  if (buffer.length === 0) {
    throw new DocumentValidationError('The uploaded file is empty (0 bytes).');
  }

  if (ext === '.txt') {
    const raw = buffer.toString('utf-8');
    const cleaned = validateMeaningfulText(raw);
    return {
      text: cleaned,
      sourceType: 'txt',
    };
  }

  if (ext === '.docx') {
    try {
      const result = await mammoth.extractRawText({ buffer });
      const cleaned = validateMeaningfulText(result.value ?? '');
      return {
        text: cleaned,
        sourceType: 'docx',
      };
    } catch (error) {
      if (error instanceof DocumentValidationError) throw error;
      throw new DocumentValidationError(
        'Unable to read the DOCX file. Please verify it is a valid, uncorrupted Microsoft Word (.docx) document.'
      );
    }
  }

  if (ext === '.pdf') {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      const cleaned = validateMeaningfulText(result.text ?? '');
      return {
        text: cleaned,
        sourceType: 'pdf',
        pageCount: result.total || undefined,
      };
    } catch (error) {
      if (error instanceof DocumentValidationError) throw error;
      throw new DocumentValidationError(
        'Unable to extract text from this PDF. Please verify the file is not password-protected, corrupted, or image-only.'
      );
    } finally {
      await parser.destroy().catch(() => {});
    }
  }

  throw new DocumentValidationError(
    'Unsupported file format. Please upload a PDF (.pdf), Word (.docx), or Text (.txt) document.'
  );
}

/**
 * Computes document summarization analytics using an average reading speed of 200 WPM.
 */
export function computeDocumentAnalytics(
  originalText: string,
  summaryText: string,
  pageCount?: number
): DocumentAnalytics {
  const WORDS_PER_MINUTE = 200;
  const originalWordCount = countWords(originalText);
  const summaryWordCount = countWords(summaryText);

  const rawReduction =
    originalWordCount > 0
      ? ((originalWordCount - summaryWordCount) / originalWordCount) * 100
      : 0;
  const reductionPercentage = Math.max(0, Math.min(99.9, Number(rawReduction.toFixed(1))));

  const originalReadingMinutes = Number((originalWordCount / WORDS_PER_MINUTE).toFixed(2));
  const summaryReadingMinutes = Number((summaryWordCount / WORDS_PER_MINUTE).toFixed(2));
  const readingTimeSavedMinutes = Number(
    Math.max(0, originalReadingMinutes - summaryReadingMinutes).toFixed(2)
  );

  return {
    originalWordCount,
    summaryWordCount,
    reductionPercentage,
    originalReadingMinutes,
    summaryReadingMinutes,
    readingTimeSavedMinutes,
    characterCount: originalText.length,
    pageCount,
  };
}
