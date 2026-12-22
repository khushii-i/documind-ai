import { AlertCircle, BookOpen, FileUp, Sparkles, Type } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { extractApiErrorMessage, requestDocumentSummary } from '../services/api';
import type { SummarizeOptions } from '../types/summary';
import { countWords, SAMPLE_ACADEMIC_TEXT } from '../utils/analytics';
import { FileUploader } from './FileUploader';
import { LoadingSkeleton } from './LoadingSkeleton';
import { OutputViewer } from './OutputViewer';
import { StatsBar } from './StatsBar';
import { SummaryControls } from './SummaryControls';
import { TextInput } from './TextInput';

type InputTab = 'upload' | 'paste';

export function SummarizerWorkspace() {
  const {
    settings,
    activeSummary,
    setActiveSummary,
    addHistoryItem,
    showToast,
  } = useAppContext();

  const [activeTab, setActiveTab] = useState<InputTab>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [documentTitle, setDocumentTitle] = useState('');
  const [options, setOptions] = useState<SummarizeOptions>({
    length: settings.defaultLength,
    format: settings.defaultFormat,
    language: settings.defaultLanguage,
    includeTakeaways: settings.defaultIncludeTakeaways,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setOptions({
      length: settings.defaultLength,
      format: settings.defaultFormat,
      language: settings.defaultLanguage,
      includeTakeaways: settings.defaultIncludeTakeaways,
    });
  }, [
    settings.defaultLength,
    settings.defaultFormat,
    settings.defaultLanguage,
    settings.defaultIncludeTakeaways,
  ]);

  const handleTabSwitch = (tab: InputTab) => {
    if (isGenerating) return;
    setErrorMessage(null);
    setActiveTab(tab);
  };

  const hasValidInput =
    activeTab === 'upload'
      ? Boolean(selectedFile)
      : countWords(pastedText) >= 15;

  const canRegenerate =
    (activeTab === 'upload' && Boolean(selectedFile)) ||
    (activeTab === 'paste' && countWords(pastedText) >= 15);

  const runSummarization = async (overrideText?: string, overrideTitle?: string) => {
    setErrorMessage(null);
    setIsGenerating(true);

    try {
      const usingOverride = typeof overrideText === 'string';
      const result = await requestDocumentSummary({
        file: !usingOverride && activeTab === 'upload' ? selectedFile : undefined,
        text: usingOverride
          ? overrideText
          : activeTab === 'paste'
            ? pastedText
            : undefined,
        saveHistory: settings.autoSaveHistory,
        options: {
          ...options,
          title: usingOverride
            ? overrideTitle
            : activeTab === 'paste' && documentTitle.trim()
              ? documentTitle.trim()
              : undefined,
        },
      });

      setActiveSummary(result);
      addHistoryItem(result);

      if (result.fallbackNotice) {
        showToast('Local NLP Fallback Active', 'info', result.fallbackNotice);
      } else {
        showToast(
          'Summary generated',
          'success',
          `${result.analytics.reductionPercentage}% content reduction achieved.`
        );
      }
    } catch (err) {
      const message = extractApiErrorMessage(err);
      setErrorMessage(message);
      showToast('Summarization failed', 'error', message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerate = async () => {
    if (activeTab === 'upload' && !selectedFile) {
      setErrorMessage('Please upload a PDF, DOCX, or TXT document first.');
      return;
    }

    if (activeTab === 'paste') {
      const words = countWords(pastedText);
      if (words < 15) {
        setErrorMessage(
          `Please paste at least 15 words of text (currently ${words} words).`
        );
        return;
      }
    }

    await runSummarization();
  };

  const handleTrySamplePaper = async () => {
    const sampleTitle = 'Automated Text Summarization & NLP Pipelines';
    setActiveTab('paste');
    setPastedText(SAMPLE_ACADEMIC_TEXT);
    setDocumentTitle(sampleTitle);
    await runSummarization(SAMPLE_ACADEMIC_TEXT, sampleTitle);
  };

  const handleClearAll = () => {
    setSelectedFile(null);
    setPastedText('');
    setDocumentTitle('');
    setActiveSummary(null);
    setErrorMessage(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6 lg:col-span-7">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Document Input Workspace
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Choose one input method: upload a file or paste raw text directly.
              </p>
            </div>

            <div className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => handleTabSwitch('upload')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                  activeTab === 'upload'
                    ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/90'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileUp className="h-3.5 w-3.5" />
                <span>Upload Document</span>
              </button>

              <button
                type="button"
                disabled={isGenerating}
                onClick={() => handleTabSwitch('paste')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                  activeTab === 'paste'
                    ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/90'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Type className="h-3.5 w-3.5" />
                <span>Paste Text</span>
              </button>
            </div>
          </div>

          {activeTab === 'upload' ? (
            <FileUploader
              selectedFile={selectedFile}
              onFileSelect={(file) => {
                setSelectedFile(file);
                setErrorMessage(null);
              }}
              disabled={isGenerating}
            />
          ) : (
            <TextInput
              value={pastedText}
              onChange={(val) => {
                setPastedText(val);
                if (errorMessage) setErrorMessage(null);
              }}
              documentTitle={documentTitle}
              onTitleChange={setDocumentTitle}
              disabled={isGenerating}
            />
          )}

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <SummaryControls
            options={options}
            onChange={setOptions}
            onGenerate={handleGenerate}
            canGenerate={hasValidInput}
            isGenerating={isGenerating}
          />
        </div>
      </div>

      {isGenerating && <LoadingSkeleton />}

      {!isGenerating && activeSummary && (
        <div className="space-y-6">
          <StatsBar analytics={activeSummary.analytics} />
          <OutputViewer
            result={activeSummary}
            onRegenerate={handleGenerate}
            onClear={handleClearAll}
            isRegenerating={isGenerating}
            canRegenerate={canRegenerate}
          />
        </div>
      )}

      {!isGenerating && !activeSummary && (
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Ready for Document Synthesis
              </h3>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-500">
                Upload a PDF, DOCX, or TXT file above—or launch an instant demonstration using our built-in academic NLP paper abstract.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleTrySamplePaper}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Try Sample Academic Paper</span>
          </button>
        </div>
      )}
    </div>
  );
}
