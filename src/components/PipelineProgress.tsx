import { PipelineStep } from '../lib/openai';

interface PipelineProgressProps {
  steps: PipelineStep[];
}

export default function PipelineProgress({ steps }: PipelineProgressProps) {
  const doneCount = steps.filter(s => s.status === 'done').length;
  const total = steps.length;
  const pct = Math.round((doneCount / total) * 100);
  const hasError = steps.some(s => s.status === 'error');
  const currentStep = steps.find(s => s.status === 'running');

  return (
    <div className="flex flex-col gap-4">
      {/* Header + overall bar */}
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-600 dark:text-slate-300">
          {hasError
            ? 'Pipeline stopped — error occurred'
            : doneCount === total
            ? 'All steps complete!'
            : currentStep
            ? currentStep.label + '…'
            : 'Starting pipeline…'}
        </span>
        <span className="font-mono text-slate-400 dark:text-slate-500 tabular-nums">
          {doneCount}/{total}
        </span>
      </div>

      {/* Overall progress bar */}
      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            hasError ? 'bg-red-400' : doneCount === total ? 'bg-emerald-400' : 'bg-indigo-400'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Step list */}
      <div className="flex flex-col gap-1.5">
        {steps.map((step, i) => (
          <StepRow key={step.id} step={step} index={i} />
        ))}
      </div>
    </div>
  );
}

function StepRow({ step, index }: { step: PipelineStep; index: number }) {
  return (
    <div
      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 ${
        step.status === 'running'
          ? 'bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800'
          : step.status === 'done'
          ? 'bg-slate-50/50 dark:bg-slate-700/20'
          : step.status === 'error'
          ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
          : 'opacity-40'
      }`}
    >
      {/* Step icon */}
      <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
        {step.status === 'done' && <CheckIcon />}
        {step.status === 'running' && <SpinnerIcon />}
        {step.status === 'error' && <ErrorIcon />}
        {step.status === 'pending' && (
          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-600">
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
      </div>

      {/* Label */}
      <span
        className={`text-xs flex-1 ${
          step.status === 'running'
            ? 'text-indigo-600 dark:text-indigo-300 font-semibold'
            : step.status === 'done'
            ? 'text-slate-500 dark:text-slate-400'
            : step.status === 'error'
            ? 'text-red-500 dark:text-red-400 font-medium'
            : 'text-slate-400 dark:text-slate-600'
        }`}
      >
        {step.label}
      </span>

      {/* Status badge */}
      {step.status === 'done' && (
        <span className="text-[10px] font-medium text-emerald-500 dark:text-emerald-400 uppercase tracking-wide">
          Done
        </span>
      )}
      {step.status === 'error' && (
        <span className="text-[10px] font-medium text-red-400 uppercase tracking-wide">
          Failed
        </span>
      )}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg className="w-4 h-4 text-indigo-500 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z" />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
