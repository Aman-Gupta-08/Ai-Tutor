"use client";

import type {
  ConceptCardData,
  RunSummary,
  UnderstandingLabel,
} from "@/lib/types";

interface SummaryCardProps {
  summary: RunSummary;
  conceptCard: ConceptCardData;
  onReset: () => void;
}

const LABEL_BADGE_STYLES: Record<UnderstandingLabel, string> = {
  "Demonstrated Understanding":
    "bg-emerald-100 text-emerald-900 border-emerald-300",
  Developing: "bg-amber-100 text-amber-900 border-amber-300",
  "Getting Started": "bg-indigo-100 text-indigo-900 border-indigo-300",
};

const LABEL_ACCENT_STYLES: Record<UnderstandingLabel, string> = {
  "Demonstrated Understanding": "border-emerald-200 bg-emerald-50/40",
  Developing: "border-amber-200 bg-amber-50/40",
  "Getting Started": "border-indigo-200 bg-indigo-50/40",
};

export function SummaryCard({
  summary,
  conceptCard,
  onReset,
}: SummaryCardProps) {
  const hasIterationTable =
    Boolean(conceptCard.referenceIterations) &&
    (conceptCard.referenceIterations?.length ?? 0) > 0;

  return (
    <section
      aria-labelledby="understanding-summary-heading"
      className={`mt-5 rounded-2xl border p-5 shadow-sm ${LABEL_ACCENT_STYLES[summary.label]}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Run Complete · Understanding Summary
          </p>
          <h3 id="understanding-summary-heading" className="sr-only">
            Understanding Summary
          </h3>
        </div>
        <span
          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${LABEL_BADGE_STYLES[summary.label]}`}
        >
          {summary.label}
        </span>
      </div>

      <div className="mt-4 space-y-4">
        {/* Evidence-Based Explanation */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Evidence-Based Assessment
          </h4>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
            {summary.explanation}
          </p>
        </div>

        {/* Worked Reference Solution (Table for Binary Search, or text for custom/preset topics) */}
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
                        <th className="py-2 pr-3 font-semibold">array[mid]</th>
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
                          <td className="py-2 pr-3 font-bold text-indigo-700">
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
                  <code className="font-mono">{conceptCard.finalIndex}</code> ·{" "}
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

        {/* Recommended Next Step */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Recommended Next Step
          </h4>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
            {summary.nextStep}
          </p>
        </div>

        {/* Reset Control */}
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
          >
            Start New Run
          </button>
        </div>
      </div>
    </section>
  );
}
