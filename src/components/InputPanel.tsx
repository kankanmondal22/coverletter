import { KeyboardEvent } from "react";

interface InputPanelProps {
    clientName: string;
    jobDescription: string;
    professionalProfile: string;
    apiKey: string;
    isLoading: boolean;
    onClientNameChange: (v: string) => void;
    onJobDescriptionChange: (v: string) => void;
    onProfessionalProfileChange: (v: string) => void;
    onApiKeyChange: (v: string) => void;
    onGenerate: () => void;
}

const MAX_CHARS = 8000;

export default function InputPanel({
    clientName,
    jobDescription,
    professionalProfile,
    apiKey,
    isLoading,
    onClientNameChange,
    onJobDescriptionChange,
    onProfessionalProfileChange,
    onApiKeyChange,
    onGenerate,
}: InputPanelProps) {
    const charCount = jobDescription.length;
    const charPct = Math.min(charCount / MAX_CHARS, 1);

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            if (!isLoading && jobDescription.trim()) onGenerate();
        }
    };

    const canGenerate =
        !isLoading &&
        jobDescription.trim().length > 0 &&
        professionalProfile.trim().length > 0;

    return (
        <div className="flex flex-col gap-5 h-full">
            {/* API Key */}
            <div>
                <label className="block text-xs font-semibold tracking-widest uppercase text-slate-400 dark:text-slate-500 mb-2">
                    API Key{" "}
                    <span className="normal-case font-normal opacity-60">
                        (optional)
                    </span>
                </label>
                <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => onApiKeyChange(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700
            bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100
            placeholder:text-slate-300 dark:placeholder:text-slate-600
            focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:focus:ring-indigo-500
            text-sm font-mono transition-all"
                />
                <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-600">
                    Stored only in memory — the letter can be generated without
                    it.
                </p>
            </div>

            {/* Client Name */}
            <div>
                <label className="block text-xs font-semibold tracking-widest uppercase text-slate-400 dark:text-slate-500 mb-2">
                    Client Name{" "}
                    <span className="normal-case font-normal opacity-60">
                        (optional)
                    </span>
                </label>
                <input
                    type="text"
                    value={clientName}
                    onChange={(e) => onClientNameChange(e.target.value)}
                    placeholder="e.g. Sarah, Acme Corp…"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700
            bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100
            placeholder:text-slate-300 dark:placeholder:text-slate-600
            focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:focus:ring-indigo-500
            text-sm transition-all"
                />
            </div>

            {/* Professional Profile */}
            <div>
                <label className="block text-xs font-semibold tracking-widest uppercase text-slate-400 dark:text-slate-500 mb-2">
                    Your Professional Profile
                </label>
                <textarea
                    value={professionalProfile}
                    onChange={(e) =>
                        onProfessionalProfileChange(e.target.value)
                    }
                    placeholder="Paste your bio, portfolio summary, key skills, past projects, certifications…"
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700
            bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100
            placeholder:text-slate-300 dark:placeholder:text-slate-600
            focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:focus:ring-indigo-500
            text-sm leading-relaxed resize-none transition-all"
                />
                <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-600">
                    Used to match your credentials to the job requirements.
                </p>
            </div>

            {/* Job Description */}
            <div className="flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-semibold tracking-widest uppercase text-slate-400 dark:text-slate-500">
                        Job Description
                    </label>
                    <span
                        className={`text-xs font-mono tabular-nums ${
                            charCount > MAX_CHARS * 0.9
                                ? "text-red-400"
                                : charCount > MAX_CHARS * 0.7
                                  ? "text-amber-400"
                                  : "text-slate-400 dark:text-slate-600"
                        }`}
                    >
                        {charCount.toLocaleString()} /{" "}
                        {MAX_CHARS.toLocaleString()}
                    </span>
                </div>

                <div className="h-0.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 mb-3 overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-300 ${
                            charPct > 0.9
                                ? "bg-red-400"
                                : charPct > 0.7
                                  ? "bg-amber-400"
                                  : "bg-indigo-400"
                        }`}
                        style={{ width: `${charPct * 100}%` }}
                    />
                </div>

                <textarea
                    value={jobDescription}
                    onChange={(e) => onJobDescriptionChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Paste the full job description here…"
                    maxLength={MAX_CHARS}
                    className="flex-1 w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700
            bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100
            placeholder:text-slate-300 dark:placeholder:text-slate-600
            focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:focus:ring-indigo-500
            text-sm leading-relaxed resize-none transition-all min-h-[160px]"
                />
            </div>

            {/* Generate Button */}
            <button
                onClick={onGenerate}
                disabled={!canGenerate}
                className={`relative w-full py-3.5 px-6 rounded-xl font-semibold text-sm tracking-wide
          transition-all duration-200 flex items-center justify-center gap-2.5
          ${
              canGenerate
                  ? "bg-indigo-500 hover:bg-indigo-600 active:scale-[0.98] text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40 cursor-pointer"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed"
          }`}
            >
                {isLoading ? (
                    <>
                        <SpinIcon />
                        Running pipeline…
                    </>
                ) : (
                    <>
                        <SparkleIcon />
                        Generate Cover Letter
                        <span className="ml-auto text-xs opacity-60 font-normal">
                            ⌘↩
                        </span>
                    </>
                )}
            </button>
        </div>
    );
}

function SpinIcon() {
    return (
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
            />
            <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
        </svg>
    );
}

function SparkleIcon() {
    return (
        <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 3l1.5 4.5L11 9l-4.5 1.5L5 15l-1.5-4.5L-1 9l4.5-1.5L5 3zM19 13l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3z"
            />
        </svg>
    );
}
