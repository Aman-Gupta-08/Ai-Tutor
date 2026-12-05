"use client";

import type { ReferenceIteration } from "@/lib/types";

export interface WorkedTraceTableProps {
  iterations: readonly ReferenceIteration[];
  midSequence?: readonly number[];
  finalIndex?: number;
  middleElementsInspected?: number;
}

export function WorkedTraceTable({
  iterations,
  midSequence = [],
  finalIndex,
  middleElementsInspected,
}: WorkedTraceTableProps) {
  return (
    <>
      <div className="mt-3 overflow-x-auto touch-pan-x pb-1">
        <table className="w-full min-w-[480px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#EAD5C8] text-[#6E5347]">
              <th className="py-2 pr-3 font-semibold">Iter</th>
              <th className="py-2 pr-3 font-semibold">low</th>
              <th className="py-2 pr-3 font-semibold">high</th>
              <th className="py-2 pr-3 font-semibold">mid</th>
              <th className="py-2 pr-3 font-semibold">array[mid]</th>
              <th className="py-2 font-semibold">Decision</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3E2D8] font-mono text-[#2C1B14]">
            {iterations.map((step) => (
              <tr key={step.iteration}>
                <td className="py-2 pr-3 font-semibold">{step.iteration}</td>
                <td className="py-2 pr-3">{step.low}</td>
                <td className="py-2 pr-3">{step.high}</td>
                <td className="py-2 pr-3 font-bold text-[#C85B32]">{step.mid}</td>
                <td className="py-2 pr-3">{step.value}</td>
                <td className="py-2 font-sans text-[#5B4236]">{step.decision}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1.5 text-[11px] font-medium text-[#6E5347] sm:hidden">
        ↔ Swipe table horizontally to inspect full Decision trace
      </p>
      <p className="mt-3 text-xs text-[#6E5347]">
        <span className="font-semibold text-[#2C1B14]">Trace Summary:</span>{" "}
        <code className="font-mono">mid</code> sequence{" "}
        <code className="font-mono">{midSequence.join(", ")}</code> · Target
        found at index <code className="font-mono">{finalIndex}</code> ·{" "}
        <code className="font-mono">{middleElementsInspected}</code> middle
        elements inspected.
      </p>
    </>
  );
}
