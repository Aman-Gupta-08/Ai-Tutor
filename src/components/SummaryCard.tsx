"use client";

import { useState } from "react";
import { BinarySearchArrayVisualizer } from "@/components/BinarySearchArrayVisualizer";
import type {
  ConceptCardData,
  RunSummary,
  UnderstandingLabel,
} from "@/lib/types";

interface SummaryCardProps {
  summary: RunSummary;
  conceptCard: ConceptCardData;
  turnCount: number;
  hintCount: number;
  onReset: () => void;
}

type SummaryTab = "assessment" | "walkthrough";

const LABEL_BADGE_STYLES: Record<UnderstandingLabel, string> = {
  "Demonstrated Understanding":
    "bg-emerald-100 text-emerald-900 border-emerald-300",
  Developing: "bg-amber-100 text-amber-900 border-amber-300",
  "Getting Started": "bg-indigo-100 text-indigo-900 border-indigo-300",
};

const LABEL_ACCENT_STYLES: Record<UnderstandingLabel, string> = {
  "Demonstrated Understanding": "border-emerald-200 bg-emerald-50/50",
  Developing: "border-amber-200 bg-amber-50/40",
  "Getting Started": "border-indigo-200 bg-indigo-50/40",
};

export function SummaryCard({
  summary,
  conceptCard,
  turnCount,
  hintCount,
  onReset,
}: SummaryCardProps) {
  const [activeTab, setActiveTab] = useState<SummaryTab>("assessment");
  const [walkthroughStep, setWalkthroughStep] = useState(0);
  const [copied, setCopied] = useState(false);

  const hasIterationTable =
    Boolean(conceptCard.array) &&
    Boolean(conceptCard.referenceIterations) &&
    (conceptCard.referenceIterations?.length ?? 0) > 0;

  const isDemonstrated = summary.label === "Demonstrated Understanding";

  async function handleCopySummary() {
    const lines = [
      `Topic: ${conceptCard.title}`,
      `Understanding Label: ${summary.label}`,
      `Turns Used: ${turnCount} / 3 | Hints Used: ${hintCount}`,
      "",
      `Evidence-Based Assessment:\n${summary.explanation}`,
      "",
      `Recommended Next Step:\n${summary.nextStep}`,
    ];

    if (summary.workedSolutionRevealed) {
      lines.push("", `Worked Reference Solution:\n${conceptCard.referenceSolution}`);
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
      className={`animate-celebrate mt-5 rounded-2xl border p-5 shadow-sm ${LABEL_ACCENT_STYLES[summary.label]}`}
    >
      {/* Header + Celebration Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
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
          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold shadow-2xs ${LABEL_BADGE_STYLES[summary.label]}`}
        >
          {summary.label}
        </span>
      </div>

      {/* Interactive Tab Toggle */}
      <div
        role="tablist"
        aria-label="Summary view tabs"
        className="mt-4 inline-flex rounded-xl border border-slate-200 bg-white p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "assessment"}
          onClick={() => setActiveTab("assessment")}
          className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            activeTab === "assessment"
              ? "bg-slate-900 text-white shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Assessment &amp; Next Step
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "walkthrough"}
          onClick={() => setActiveTab("walkthrough")}
          className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            activeTab === "walkthrough"
              ? "bg-slate-900 text-white shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Interactive Iteration Walkthrough
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "assessment" ? (
        <div className="mt-4 space-y-4">
          <div className="rounded-xl border border-slate-200/80 bg-white p-4">
            <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Evidence-Based Assessment
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
              {summary.explanation}
            </p>
          </div>

          {summary.workedSolutionRevealed && (
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Worked Reference Solution
              </h4>

              {hasIterationTable ? (
                <>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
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
                      <tbody className="divide-y divide-slate-100 font-mono text-slate-800">
                        {conceptCard.referenceIterations?.map((step) => (
                          <tr key={step.iteration}>
                            <td className="py-2 pr-3 font-semibold">
                              {step.iteration}
                            </td>
                            <td className="py-2 pr-3">{step.low}</td>
                            <td className="py-2 pr-3">{step.high}</td>
                            <td className="py-2 pr-3 font-bold text-amber-700">
                              {step.mid}
                            </td>
                            <td className="py-2 pr-3">{step.value}</td>
                            <td className="py-2 font-sans text-slate-700">
                              {step.decision}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-3 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">
                      Trace Summary:
                    </span>{" "}
                    <code className="font-mono">mid</code> sequence{" "}
                    <code className="font-mono">
                      {(conceptCard.midSequence ?? []).join(", ")}
                    </code>{" "}
                    · Target found at index{" "}
                    <code className="font-mono">{conceptCard.finalIndex}</code>{" "}
                    ·{" "}
                    <code className="font-mono">
                      {conceptCard.middleElementsInspected}
                    </code>{" "}
                    middle elements inspected.
                  </p>
                </>
              ) : (
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                  {conceptCard.referenceSolution}
                </p>
              )}
            </div>
          )}

          <div className="rounded-xl border border-slate-200/80 bg-white p-4">
            <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Recommended Next Step
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
              {summary.nextStep}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {hasIterationTable &&
          conceptCard.array &&
          conceptCard.referenceIterations ? (
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Binary Search Visual Walkthrough
                </h4>
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="rounded bg-blue-600 px-1.5 py-0.5 font-bold text-white">
                    low
                  </span>
                  <span className="rounded bg-amber-500 px-1.5 py-0.5 font-bold text-white">
                    mid
                  </span>
                  <span className="rounded bg-purple-600 px-1.5 py-0.5 font-bold text-white">
                    high
                  </span>
                </div>
              </div>

              <BinarySearchArrayVisualizer
                array={conceptCard.array}
                activeStep={
                  conceptCard.referenceIterations[walkthroughStep] ??
                  conceptCard.referenceIterations[0]
                }
                showTraceControls
                stepIndex={walkthroughStep}
                totalSteps={conceptCard.referenceIterations.length}
                onStepChange={setWalkthroughStep}
              />
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Checkpoint Walkthrough ({walkthroughStep + 1} of{" "}
                  {conceptCard.checkpoints.length})
                </h4>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={walkthroughStep <= 0}
                    onClick={() =>
                      setWalkthroughStep((prev) => Math.max(0, prev - 1))
                    }
                    className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={
                      walkthroughStep >= conceptCard.checkpoints.length - 1
                    }
                    onClick={() =>
                      setWalkthroughStep((prev) =>
                        Math.min(conceptCard.checkpoints.length - 1, prev + 1)
                      )
                    }
                    className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>

              {conceptCard.checkpoints[walkthroughStep] && (
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5">
                  <p className="text-sm font-bold text-slate-900">
                    {walkthroughStep + 1}.{" "}
                    {conceptCard.checkpoints[walkthroughStep].title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {conceptCard.checkpoints[walkthroughStep].description}
                  </p>
                </div>
              )}

              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Full Reference Solution
                </p>
                <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
                  {conceptCard.referenceSolution}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopySummary()}
          className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {copied ? "Copied!" : "Copy Summary"}
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
        >
          Start New Run
        </button>
      </div>
    </section>
  );
}
