import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  FileCheck2,
  FileText,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { formatFileSize } from '../utils/analytics';

interface FileUploaderProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  disabled?: boolean;
}

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'];

function getExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  return idx >= 0 ? filename.slice(idx).toLowerCase() : '';
}

export function FileUploader({
  selectedFile,
  onFileSelect,
  disabled = false,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const validateAndAccept = (file: File | undefined) => {
    if (!file) return;
    setValidationError(null);

    const ext = getExtension(file.name);
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setValidationError(
        `Unsupported format "${ext || 'unknown'}". Please upload a PDF (.pdf), Word (.docx), or Text (.txt) file.`
      );
      return;
    }

    if (file.size === 0) {
      setValidationError(
        'The selected file is empty (0 bytes). Please choose a valid document.'
      );
      return;
    }

    if (file.size > MAX_BYTES) {
      setValidationError(
        `File size (${formatFileSize(file.size)}) exceeds the 10 MB maximum limit.`
      );
      return;
    }

    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const dropped = e.dataTransfer.files?.[0];
    validateAndAccept(dropped);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    validateAndAccept(file);
    e.target.value = '';
  };

  const fileExtension = selectedFile
    ? getExtension(selectedFile.name).replace('.', '').toUpperCase()
    : '';

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled}
      />

      {!selectedFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => !disabled && inputRef.current?.click()}
          role="button"
          tabIndex={disabled ? -1 : 0}
          onKeyDown={(e) => {
            if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`group flex min-h-[248px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition-all duration-150 ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/70'
              : 'border-slate-300 bg-gradient-to-b from-slate-50/80 to-white hover:border-indigo-400 hover:bg-indigo-50/20'
          } ${disabled ? 'pointer-events-none opacity-60' : ''}`}
        >
          <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600 transition-transform duration-150 group-hover:-translate-y-0.5">
            <UploadCloud className="h-5 w-5" />
          </div>

          <p className="font-display text-sm font-semibold text-slate-900">
            Drop your document here, or browse from disk
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
            Uploaded files are extracted securely on the server and deleted immediately after synthesis.
          </p>

          <button
            type="button"
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Browse Files</span>
          </button>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-medium text-slate-500">
            <span>PDF (.pdf)</span>
            <span aria-hidden="true">·</span>
            <span>Microsoft Word (.docx)</span>
            <span aria-hidden="true">·</span>
            <span>Plain Text (.txt)</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Max 10 MB</span>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-200 bg-white text-indigo-600 shadow-2xs">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-slate-900">
                  {selectedFile.name}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                  <span>{fileExtension} Document</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatFileSize(selectedFile.size)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-sans font-medium text-emerald-700">
                    Validated & Ready
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Replace</span>
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  setValidationError(null);
                  onFileSelect(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {validationError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{validationError}</span>
        </div>
      )}
    </div>
  );
}
