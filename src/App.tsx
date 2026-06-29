import { useState, useEffect } from "react";
import Header from "./components/Header";
import InputPanel from "./components/InputPanel";
import OutputPanel from "./components/OutputPanel";
import ToastContainer from "./components/ToastContainer";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useToast } from "./hooks/useToast";
import { runPipeline, PIPELINE_STEPS, PipelineStep } from "./lib/openai";

export default function App() {
    // Dark mode
    const [isDark, setIsDark] = useLocalStorage("cl-dark", false);
    useEffect(() => {
        document.documentElement.classList.toggle("dark", isDark);
    }, [isDark]);

    // Persisted inputs
    const [clientName, setClientName] = useLocalStorage("cl-client-name", "");
    const [jobDescription, setJobDescription] = useLocalStorage(
        "cl-job-desc",
        "",
    );
    const [professionalProfile, setProfessionalProfile] = useLocalStorage(
        "cl-profile",
        "",
    );

    // Non-persisted state
    const [apiKey, setApiKey] = useState("");
    const [letter, setLetter] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>(
        PIPELINE_STEPS.map((s) => ({ ...s })),
    );

    const { toasts, addToast, removeToast } = useToast();

    const handleGenerate = async () => {
        if (!jobDescription.trim()) {
            addToast("Please paste a job description.", "error");
            return;
        }
        if (!professionalProfile.trim()) {
            addToast("Please add your professional profile.", "error");
            return;
        }

        setIsLoading(true);
        setError(null);
        setLetter("");
        setPipelineSteps(
            PIPELINE_STEPS.map((s) => ({ ...s, status: "pending" as const })),
        );

        try {
            const result = await runPipeline({
                clientName,
                jobDescription,
                professionalProfile,
                onStepUpdate: (steps) => setPipelineSteps(steps),
            });
            setLetter(result);
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            setError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(letter);
            addToast("Copied to clipboard!", "success");
        } catch {
            addToast("Could not copy. Select and copy manually.", "error");
        }
    };

    const handleClear = () => {
        setLetter("");
        setError(null);
        setPipelineSteps(
            PIPELINE_STEPS.map((s) => ({ ...s, status: "pending" as const })),
        );
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
            <Header isDark={isDark} onToggleDark={() => setIsDark((d) => !d)} />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 lg:items-start">
                    {/* Left: Input */}
                    <div className="bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-sm p-6 lg:p-7 flex flex-col gap-0">
                        <InputPanel
                            clientName={clientName}
                            jobDescription={jobDescription}
                            professionalProfile={professionalProfile}
                            apiKey={apiKey}
                            isLoading={isLoading}
                            onClientNameChange={setClientName}
                            onJobDescriptionChange={setJobDescription}
                            onProfessionalProfileChange={setProfessionalProfile}
                            onApiKeyChange={setApiKey}
                            onGenerate={handleGenerate}
                        />
                    </div>

                    {/* Right: Output */}
                    <div className="bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-sm p-6 lg:p-7 min-h-[600px] flex flex-col">
                        <OutputPanel
                            letter={letter}
                            isLoading={isLoading}
                            pipelineSteps={pipelineSteps}
                            error={error}
                            onCopy={handleCopy}
                            onRegenerate={handleGenerate}
                            onClear={handleClear}
                        />
                    </div>
                </div>
            </main>

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
