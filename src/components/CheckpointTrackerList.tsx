"use client";

import type { ConceptCheckpoint } from "@/lib/types";

export interface CheckpointTrackerListProps {
  checkpoints: readonly ConceptCheckpoint[];
  checkpointMatches: readonly boolean[];
}

function CheckCircle2Icon({ checked }: { checked: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
        checked ? "scale-110 text-emerald-600" : "scale-100 text-[#9A7F72]"
      }`}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function CheckpointTrackerList({
  checkpoints,
  checkpointMatches,
}: CheckpointTrackerListProps) {
  const matchedCount = checkpointMatches.filter(Boolean).length;

  return (
    <section aria-labelledby="checkpoints-heading">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h3
          id="checkpoints-heading"
          className="text-xs font-bold tracking-wider text-[#6E5347] uppercase"
        >
          Checkpoint Self-Check
        </h3>
        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
          {matchedCount} / {checkpoints.length} covered
        </span>
      </div>

      <ol className="space-y-2">
        {checkpoints.map((cp, idx) => {
          const isMatched = Boolean(checkpointMatches[idx]);
          return (
            <li
              key={cp.id}
              className={`rounded-xl border p-3 transition-all duration-300 ${
                isMatched
                  ? "border-emerald-300 bg-emerald-50/70 shadow-2xs"
                  : "border-[#EAD5C8] bg-[#FFF5F0]"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5">
                  <CheckCircle2Icon checked={isMatched} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <p
                      className={`text-sm font-semibold transition-colors ${
                        isMatched ? "text-emerald-950" : "text-[#2C1B14]"
                      }`}
                    >
                      {idx + 1}. {cp.title}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isMatched
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-[#F9E6DC] text-[#6E5347]"
                      }`}
                    >
                      {isMatched ? "Covered" : "Pending"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#6E5347]">
                    {cp.description}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
