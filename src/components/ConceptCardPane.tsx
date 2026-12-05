"use client";

import { CONCEPT_CARD } from "@/lib/conceptCard";

export function ConceptCardPane() {
  return (
    <aside
      aria-label="Binary Search Concept Card and Practice Problem"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
            Concept Card
          </span>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
            {CONCEPT_CARD.title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{CONCEPT_CARD.subtitle}</p>
        </div>
      </div>

      {/* Practice Problem */}
      <section aria-labelledby="practice-problem-heading" className="mb-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3
            id="practice-problem-heading"
            className="text-xs font-semibold tracking-wider text-slate-500 uppercase"
          >
            Practice Problem
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
              Target: {CONCEPT_CARD.target}
            </span>
            <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              Time: {CONCEPT_CARD.timeComplexity}
            </span>
            <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              Space: {CONCEPT_CARD.spaceComplexity}
            </span>
          </div>
        </div>

        {/* Array with zero-based index labels above each value */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="grid grid-cols-9 gap-1.5">
            {CONCEPT_CARD.array.map((value, index) => (
              <div key={index} className="flex flex-col items-center">
                <span
                  aria-label={`Index ${index}`}
                  className="mb-1 font-mono text-[11px] font-semibold text-slate-500"
                >
                  {index}
                </span>
                <div className="flex h-10 w-full items-center justify-center rounded-lg border border-slate-200 bg-white font-mono text-sm font-bold text-slate-900 shadow-2xs">
                  {value}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 rounded-lg bg-white px-3 py-2 font-mono text-xs text-slate-700 ring-1 ring-slate-200">
            Formula: {CONCEPT_CARD.formula}
          </p>
        </div>
      </section>

      {/* Learning Notes */}
      <section aria-labelledby="learning-notes-heading" className="mb-6">
        <h3
          id="learning-notes-heading"
          className="mb-2.5 text-xs font-semibold tracking-wider text-slate-500 uppercase"
        >
          Learning Notes
        </h3>
        <ul className="space-y-2 text-sm leading-relaxed text-slate-700">
          {CONCEPT_CARD.learningNotes.map((note, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500"
              />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 5 Required Checkpoints */}
      <section aria-labelledby="checkpoints-heading">
        <h3
          id="checkpoints-heading"
          className="mb-2.5 text-xs font-semibold tracking-wider text-slate-500 uppercase"
        >
          5 Required Explanation Checkpoints
        </h3>
        <ol className="space-y-2.5">
          {CONCEPT_CARD.checkpoints.map((cp, idx) => (
            <li
              key={cp.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
            >
              <div className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {cp.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {cp.description}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </aside>
  );
}
