import { PipelineStep } from '../lib/openai';
import PipelineProgress from './PipelineProgress';

interface OutputPanelProps {
  letter: string;
  isLoading: boolean;
  pipelineSteps: PipelineStep[];
  error: string | null;
  onCopy: () => void;
  onRegenerate: () => void;
  onClear: () => void;
}

export default function OutputPanel({
  letter,
  isLoading,
  pipelineSteps,
  error,
  onCopy,
  onRegenerate,
  onClear,
}: OutputPanelProps) {
  const isEmpty = !letter && !isLoading && !error;

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Action bar */}
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold tracking-widest uppercase text-slate-400 dark:text-slate-500">
          Cover Letter
        </h2>
        {(letter || error) && (
          <div className="flex items-center gap-2">
            {letter && (
              <>
                <ActionButton onClick={onCopy} icon={<CopyIcon />} label="Copy" variant="primary" />
                <ActionButton onClick={onRegenerate} icon={<RefreshIcon />} label="Regenerate" />
              </>
            )}
            <ActionButton onClick={onClear} icon={<TrashIcon />} label="Clear" variant="danger" />
          </div>
        )}
      </div>

      {/* Main content area */}
      <div className={`flex-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden min-h-[300px] ${isLoading ? 'flex flex-col' : 'relative'}`}>

        {/* Empty state */}
        {isEmpty && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center p-8">
            <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center">
              <DocumentIcon />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Your cover letter will appear here
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-600 mt-1">
                Fill in the details on the left and click Generate
              </p>
            </div>
            <div className="flex flex-col gap-1.5 mt-2 text-xs text-slate-400 dark:text-slate-600">
              <StepHint n="1" label="Analyzes pain points, skills & objectives" />
              <StepHint n="2" label="Crafts hook, solution & credibility" />
              <StepHint n="3" label="Assembles & refines your cover letter" />
            </div>
          </div>
        )}

        {/* Pipeline progress view */}
        {isLoading && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Top: pipeline steps */}
            <div className="flex-1 overflow-y-auto p-5">
              <PipelineProgress steps={pipelineSteps} />
            </div>
          </div>
        )}

        {/* Error state */}
        {error && !isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-400">
              <ErrorIcon />
            </div>
            <div>
              <p className="text-sm font-semibold text-red-500 dark:text-red-400">
                Pipeline failed
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-xs leading-relaxed">
                {error}
              </p>
            </div>
            <button
              onClick={onClear}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 underline underline-offset-2 transition-colors"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Generated letter */}
        {letter && !isLoading && (
          <div className="h-full overflow-y-auto p-6 lg:p-8">
            <div
              className="text-sm leading-[1.85] text-slate-700 dark:text-slate-300
                whitespace-pre-wrap selection:bg-indigo-100 dark:selection:bg-indigo-900/50
                select-text cursor-text"
            >
              {letter}
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between">
              <span className="text-xs text-slate-400 dark:text-slate-600">
                {letter.split(/\s+/).filter(Boolean).length} words
              </span>
              <button
                onClick={onCopy}
                className="text-xs text-indigo-500 hover:text-indigo-600 dark:text-indigo-400
                  font-medium transition-colors flex items-center gap-1.5"
              >
                <CopyIcon small />
                Copy to clipboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StepHint({ n, label }: { n: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-700/60 flex items-center justify-center text-[10px] font-mono text-slate-400 flex-shrink-0">
        {n}
      </span>
      <span>{label}</span>
    </div>
  );
}

function ActionButton({
  onClick, icon, label, variant = 'default',
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  variant?: 'default' | 'primary' | 'danger';
}) {
  const styles = {
    default: 'bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700',
    primary: 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-sm shadow-indigo-200 dark:shadow-indigo-900/40',
    danger:  'bg-slate-100 dark:bg-slate-700/60 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20',
  };
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
        transition-all duration-150 active:scale-95 ${styles[variant]}`}
    >
      {icon}
      {label}
    </button>
  );
}

function CopyIcon({ small }: { small?: boolean }) {
  const size = small ? 'w-3 h-3' : 'w-3.5 h-3.5';
  return (
    <svg className={size} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
}

function DocumentIcon() {
  return (
    <svg className="w-6 h-6 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
}
