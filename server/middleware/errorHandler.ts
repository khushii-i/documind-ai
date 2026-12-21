import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { DocumentValidationError } from '../services/documentParser.ts';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({
        success: false,
        error: 'File size exceeds the 10 MB maximum limit.',
      });
      return;
    }

    res.status(400).json({
      success: false,
      error:
        'Unsupported file type. Please upload a valid PDF (.pdf), Word (.docx), or Text (.txt) document.',
    });
    return;
  }

  if (err instanceof DocumentValidationError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
    return;
  }

  const statusCode =
    typeof (err as { statusCode?: number })?.statusCode === 'number'
      ? (err as { statusCode: number }).statusCode
      : 500;

  const message =
    statusCode < 500 && err instanceof Error
      ? err.message
      : 'An unexpected server error occurred while processing your document.';

  if (statusCode >= 500) {
    console.error('[DocuMind API Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    error: message,
  });
}
