"use client";

import { useState } from "react";
import { VisualStepCanvas } from "@/components/VisualStagePane";
import type {
  ConceptCardData,
  RunSummary,
  UnderstandingLabel,
} from "@/lib/types";

interface SummaryCardProps {
  summary: RunSummary;
  activeTopic: ConceptCardData;
  turnCount: number;
  hintCount: number;
  onReset: () => void;
}

type SummaryTab = "assessment" | "walkthrough";

const LABEL_BADGE_STYLES: Record<UnderstandingLabel, string> = {
  "Demonstrated Understanding":
    "bg-emerald-100 text-emerald-900 border-emerald-300",
  Developing: "bg-amber-100 text-amber-900 border-amber-300",
  "Getting Started": "bg-[#F9E6DC] text-[#C85B32] border-[#D9B8A6]",
};

const LABEL_ACCENT_STYLES: Record<UnderstandingLabel, string> = {
  "Demonstrated Understanding": "border-emerald-200 bg-emerald-50/50",
  Developing: "border-amber-200 bg-amber-50/40",
  "Getting Started": "border-[#EAD5C8] bg-[#FDF2EC]",
};

export function SummaryCard({
  summary,
  activeTopic,
  turnCount,
  hintCount,
  onReset,
}: SummaryCardProps) {
  const [activeTab, setActiveTab] = useState<SummaryTab>("assessment");
  const [walkthroughStep, setWalkthroughStep] = useState(0);
  const [copied, setCopied] = useState(false);

  const visualSteps = activeTopic.visualSteps ?? [];
  const hasIterationTable =
    Boolean(activeTopic.referenceIterations) &&
    (activeTopic.referenceIterations?.length ?? 0) > 0;
  const isDemonstrated = summary.label === "Demonstrated Understanding";

  async function handleCopySummary() {
    const lines = [
      `Subject: ${activeTopic.subject ?? "Custom Notes"}`,
      `Topic: ${activeTopic.title}`,
      `Understanding Label: ${summary.label}`,
      `Turns Used: ${turnCount} / 3 | Hints Used: ${hintCount}`,
      "",
      `Evidence-Based Assessment:\n${summary.explanation}`,
      "",
      `Recommended Next Step:\n${summary.nextStep}`,
    ];

    if (summary.workedSolutionRevealed) {
      lines.push(
        "",
        `Worked Reference Solution:\n${activeTopic.referenceSolution}`
      );
    }

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      aria-labelledby="understanding-summary-heading"
      className={`animate-celebrate mt-5 rounded-2xl border p-4 shadow-sm md:p-6 ${LABEL_ACCENT_STYLES[summary.label]}`}
    >
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#6E5347] uppercase">
            Run Complete · Understanding Summary
          </p>
          <h3 id="understanding-summary-heading" className="sr-only">
            Understanding Summary
          </h3>
          {isDemonstrated && (
            <p className="mt-1 text-xs font-semibold text-emerald-700">
              ★ Solved independently with zero hints!
            </p>
          )}
        </div>
        <span
          className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-bold shadow-2xs ${LABEL_BADGE_STYLES[summary.label]}`}
        >
          {summary.label}
        </span>
      </div>

      {/* Adaptive Run Stats Strip */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-[#EAD5C8] bg-white/90 px-3.5 py-2.5">
          <p className="text-[11px] font-semibold tracking-wider text-[#6E5347] uppercase">
            Subject
          </p>
          <p className="mt-0.5 truncate text-sm font-bold text-[#2C1B14]">
            {activeTopic.subject ?? "Custom Notes"}
          </p>
        </div>
        <div className="rounded-xl border border-[#EAD5C8] bg-white/90 px-3.5 py-2.5">
          <p className="text-[11px] font-semibold tracking-wider text-[#6E5347] uppercase">
            Turns Used
          </p>
          <p className="mt-0.5 font-mono text-sm font-bold text-[#2C1B14]">
            {turnCount} / 3
          </p>
        </div>
        <div className="rounded-xl border border-[#EAD5C8] bg-white/90 px-3.5 py-2.5">
          <p className="text-[11px] font-semibold tracking-wider text-[#6E5347] uppercase">
            Hints Used
          </p>
          <p className="mt-0.5 font-mono text-sm font-bold text-[#2C1B14]">
            {hintCount}
          </p>
        </div>
      </div>

      {/* Tab Toggle */}
      <div
        role="tablist"
        aria-label="Summary view tabs"
        className="mt-4 grid w-full grid-cols-1 gap-1 rounded-xl border border-[#EAD5C8] bg-white p-1 sm:inline-grid sm:w-auto sm:grid-cols-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "assessment"}
          onClick={() => setActiveTab("assessment")}
          className={`min-h-12 cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition ${
            activeTab === "assessment"
              ? "bg-[#2C1B14] text-white shadow-2xs"
              : "text-[#6E5347] hover:text-[#2C1B14]"
          }`}
        >
          Assessment &amp; Next Step
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "walkthrough"}
          onClick={() => setActiveTab("walkthrough")}
          className={`min-h-12 cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition ${
            activeTab === "walkthrough"
              ? "bg-[#2C1B14] text-white shadow-2xs"
              : "text-[#6E5347] hover:text-[#2C1B14]"
          }`}
        >
          Visual Step Walkthrough
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "assessment" ? (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#EAD5C8] bg-white p-4">
              <h4 className="text-xs font-semibold tracking-wider text-[#6E5347] uppercase">
                Evidence-Based Assessment
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-[#2C1B14]">
                {summary.explanation}
              </p>
            </div>

            <div className="rounded-xl border border-[#EAD5C8] bg-white p-4">
              <h4 className="text-xs font-semibold tracking-wider text-[#6E5347] uppercase">
                Recommended Next Step
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-[#2C1B14]">
                {summary.nextStep}
              </p>
            </div>
          </div>

          {summary.workedSolutionRevealed && (
            <div className="rounded-xl border border-[#EAD5C8] bg-white p-4">
              <h4 className="text-xs font-semibold tracking-wider text-[#6E5347] uppercase">
                Worked Reference Solution
              </h4>

              {hasIterationTable ? (
                <>
                  <div className="mt-3 overflow-x-auto touch-pan-x pb-1">
                    <table className="w-full min-w-[480px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#EAD5C8] text-[#6E5347]">
                          <th className="py-2 pr-3 font-semibold">Iter</th>
                          <th className="py-2 pr-3 font-semibold">low</th>
                          <th className="py-2 pr-3 font-semibold">high</th>
                          <th className="py-2 pr-3 font-semibold">mid</th>
                          <th className="py-2 pr-3 font-semibold">
                            array[mid]
                          </th>
                          <th className="py-2 font-semibold">Decision</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F3E2D8] font-mono text-[#2C1B14]">
                        {activeTopic.referenceIterations?.map((step) => (
                          <tr key={step.iteration}>
                            <td className="py-2 pr-3 font-semibold">
                              {step.iteration}
                            </td>
                            <td className="py-2 pr-3">{step.low}</td>
                            <td className="py-2 pr-3">{step.high}</td>
                            <td className="py-2 pr-3 font-bold text-[#C85B32]">
                              {step.mid}
                            </td>
                            <td className="py-2 pr-3">{step.value}</td>
                            <td className="py-2 font-sans text-[#5B4236]">
                              {step.decision}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-3 text-xs text-[#6E5347]">
                    <span className="font-semibold text-[#2C1B14]">
                      Trace Summary:
                    </span>{" "}
                    <code className="font-mono">mid</code> sequence{" "}
                    <code className="font-mono">
                      {(activeTopic.midSequence ?? []).join(", ")}
                    </code>{" "}
                    · Target found at index{" "}
                    <code className="font-mono">{activeTopic.finalIndex}</code>{" "}
                    ·{" "}
                    <code className="font-mono">
                      {activeTopic.middleElementsInspected}
                    </code>{" "}
                    middle elements inspected.
                  </p>
                </>
              ) : (
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#2C1B14]">
                  {activeTopic.referenceSolution}
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 space-y-3 rounded-xl border border-[#EAD5C8] bg-white p-4">
          {visualSteps.length > 0 ? (
            <>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <h4 className="text-xs font-semibold tracking-wider text-[#6E5347] uppercase">
                  Step {walkthroughStep + 1} of {visualSteps.length}
                </h4>
                <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-1.5">
                  <button
                    type="button"
                    disabled={walkthroughStep <= 0}
                    onClick={() =>
                      setWalkthroughStep((prev) => Math.max(0, prev - 1))
                    }
                    className="min-h-12 cursor-pointer rounded-lg border border-[#EAD5C8] bg-[#FDF2EC] px-4 py-2 text-xs font-semibold text-[#2C1B14] hover:bg-[#F9E6DC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={walkthroughStep >= visualSteps.length - 1}
                    onClick={() =>
                      setWalkthroughStep((prev) =>
                        Math.min(visualSteps.length - 1, prev + 1)
                      )
                    }
                    className="min-h-12 cursor-pointer rounded-lg border border-[#EAD5C8] bg-[#FDF2EC] px-4 py-2 text-xs font-semibold text-[#2C1B14] hover:bg-[#F9E6DC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>

              {visualSteps[walkthroughStep] && (
                <VisualStepCanvas
                  activeTopic={activeTopic}
                  step={visualSteps[walkthroughStep]}
                />
              )}
            </>
          ) : (
            <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#5B4236]">
              {activeTopic.referenceSolution}
            </p>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={() => void handleCopySummary()}
          className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl border border-[#D96B43] bg-white px-4 py-2.5 text-sm font-semibold text-[#C85B32] shadow-2xs transition hover:bg-[#FFF5F0] focus:outline-none focus:ring-2 focus:ring-[#D96B43] sm:w-auto"
        >
          {copied ? "Copied!" : "Copy Summary"}
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-[#D96B43] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#C85B32] focus:outline-none focus:ring-2 focus:ring-[#D96B43] focus:ring-offset-2 sm:w-auto"
        >
          Start New Run
        </button>
      </div>
    </section>
  );
}
