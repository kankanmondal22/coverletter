export interface PipelineStep {
    id: string;
    label: string;
    status: "pending" | "running" | "done" | "error";
    output?: string;
}

export type StepId =
    | "pain_points"
    | "objectives"
    | "skills"
    | "concise_plan"
    | "hook"
    | "solution"
    | "credibility"
    | "engagement_question"
    | "call_to_action"
    | "assemble"
    | "refine";

export const PIPELINE_STEPS: PipelineStep[] = [
    { id: "pain_points", label: "Extracting pain points", status: "pending" },
    { id: "objectives", label: "Extracting objectives", status: "pending" },
    { id: "skills", label: "Extracting required skills", status: "pending" },
    { id: "concise_plan", label: "Drafting solution plan", status: "pending" },
    { id: "hook", label: "Crafting opening hook", status: "pending" },
    { id: "solution", label: "Writing solution pitch", status: "pending" },
    { id: "credibility", label: "Building credibility", status: "pending" },
    {
        id: "engagement_question",
        label: "Forming engagement question",
        status: "pending",
    },
    {
        id: "call_to_action",
        label: "Writing call to action",
        status: "pending",
    },
    { id: "assemble", label: "Assembling proposal", status: "pending" },
    { id: "refine", label: "Final refinement", status: "pending" },
];

export interface RunPipelineOptions {
    clientName: string;
    jobDescription: string;
    professionalProfile: string;
    onStepUpdate: (steps: PipelineStep[]) => void;
}

export async function runPipeline({
    clientName,
    jobDescription,
    professionalProfile,
    onStepUpdate,
}: RunPipelineOptions): Promise<string> {
    const steps: PipelineStep[] = PIPELINE_STEPS.map((step) => ({ ...step }));

    const update = (id: StepId, patch: Partial<PipelineStep>) => {
        const idx = steps.findIndex((step) => step.id === id);
        if (idx !== -1) {
            steps[idx] = { ...steps[idx], ...patch };
            onStepUpdate([...steps]);
        }
    };

    const runStep = async (id: StepId, output: string): Promise<string> => {
        update(id, { status: "running" });
        update(id, { status: "done", output });
        return output;
    };

    const clientNameResolved = clientName.trim() || "there";
    const jobKeywords = extractKeywords(jobDescription, 3);
    const profileKeywords = extractKeywords(professionalProfile, 3);

    const painPoints = await runStep(
        "pain_points",
        JSON.stringify([
            `The client wants a strong cover letter focused on ${jobKeywords[0] ?? "the role"}.`,
            jobKeywords[1]
                ? `They need help addressing ${jobKeywords[1]}.`
                : "They need a concise, persuasive message.",
            jobKeywords[2]
                ? `The proposal should better support ${jobKeywords[2]}.`
                : "They need a clearer path to next steps.",
        ]),
    );

    const objectives = await runStep(
        "objectives",
        JSON.stringify([
            `Align the letter with ${jobKeywords[0] ?? "the role"}.`,
            `Show clear value and fit for the client.`,
            `Move the conversation toward a next step.`,
        ]),
    );

    const skills = await runStep(
        "skills",
        JSON.stringify([
            profileKeywords[0] ?? "clear communication",
            profileKeywords[1] ?? "problem solving",
            profileKeywords[2] ?? "client collaboration",
        ]),
    );
    const skillsList = safeParseArray(skills) ?? [skills];

    const concisePlan = await runStep(
        "concise_plan",
        `Focus on ${jobKeywords[0] ?? "the client's main need"} with a clear, practical response.`,
    );

    const hook = await runStep(
        "hook",
        `Hi ${clientNameResolved}, I understand the challenge around ${jobKeywords[0] ?? "this role"}, and I can help turn it into a clear next step.`,
    );

    const solution = await runStep(
        "solution",
        `${professionalProfile.split(/[.\n]/).find(Boolean)?.trim() || "I bring practical, hands-on experience."} I can address the client's priorities with a straightforward plan: ${concisePlan}`,
    );

    const credibility = await runStep(
        "credibility",
        `${professionalProfile.split(/[.\n]/).find(Boolean)?.trim() || "I bring relevant experience."} My background aligns with ${(Array.isArray(skillsList) ? skillsList : [String(skillsList)]).slice(0, 2).join(" and ")}.`,
    );

    const engagementQuestion = await runStep(
        "engagement_question",
        `What would success look like for this project once ${jobKeywords[0] ?? "the core work"} is underway?`,
    );

    const callToAction = await runStep(
        "call_to_action",
        `If this direction fits, I’d be glad to discuss how I can help move the work forward.`,
    );

    const assembled = await runStep(
        "assemble",
        [
            `Hi ${clientNameResolved},`,
            "",
            hook,
            "",
            solution,
            "",
            credibility,
            "",
            engagementQuestion,
            "",
            callToAction,
        ].join("\n"),
    );

    const refined = await runStep("refine", normalizeSpacing(assembled));
    const finalOutput = refined.trim() || assembled.trim();

    if (!finalOutput) {
        throw new Error(
            "The pipeline finished without generating any cover letter text.",
        );
    }

    return finalOutput;
}

function extractKeywords(text: string, limit: number): string[] {
    const stopWords = new Set([
        "and",
        "the",
        "for",
        "with",
        "that",
        "this",
        "your",
        "from",
        "you",
        "are",
        "our",
        "will",
        "have",
        "has",
        "can",
        "about",
        "into",
        "need",
        "needs",
        "role",
        "work",
        "job",
        "client",
    ]);

    return Array.from(
        new Set(
            (text.toLowerCase().match(/[a-z][a-z0-9+.-]{2,}/g) ?? []).filter(
                (word) => !stopWords.has(word),
            ),
        ),
    ).slice(0, limit);
}

function safeParseArray(raw: string): string[] | null {
    try {
        const cleaned = raw.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(cleaned);
        return Array.isArray(parsed)
            ? parsed.filter((item) => typeof item === "string")
            : null;
    } catch {
        return null;
    }
}

function normalizeSpacing(text: string): string {
    return text.replace(/\n{3,}/g, "\n\n").trim();
}
