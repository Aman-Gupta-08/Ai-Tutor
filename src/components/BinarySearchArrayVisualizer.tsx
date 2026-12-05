"use client";

import type { ReferenceIteration } from "@/lib/types";

interface BinarySearchArrayVisualizerProps {
  array: readonly number[];
  selectedIndex?: number | null;
  onSelectIndex?: (index: number) => void;
  activeStep?: ReferenceIteration | null;
  showTraceControls?: boolean;
  stepIndex?: number;
  totalSteps?: number;
  onStepChange?: (nextIndex: number) => void;
}

export function BinarySearchArrayVisualizer({
  array,
  selectedIndex = null,
  onSelectIndex,
  activeStep = null,
  showTraceControls = false,
  stepIndex = 0,
  totalSteps = 0,
  onStepChange,
}: BinarySearchArrayVisualizerProps) {
  return (
    <div className="rounded-xl border border-[#EAD5C8] bg-[#FDF2EC] p-3">
      <div className="grid grid-cols-9 gap-1.5">
        {array.map((value, index) => {
          const isLow = activeStep !== null && index === activeStep.low;
          const isMid = activeStep !== null && index === activeStep.mid;
          const isHigh = activeStep !== null && index === activeStep.high;
          const isEliminated =
            activeStep !== null &&
            (index < activeStep.low || index > activeStep.high);
          const isSelected = selectedIndex === index;

          return (
            <button
              key={index}
              type="button"
              onClick={onSelectIndex ? () => onSelectIndex(index) : undefined}
              disabled={!onSelectIndex}
              aria-label={`Index ${index}, value ${value}`}
              className={`group flex flex-col items-center rounded-lg p-1 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#D96B43] ${
                onSelectIndex ? "cursor-pointer" : "cursor-default"
              } ${isEliminated ? "scale-95 opacity-35" : "opacity-100"}`}
            >
              <span className="mb-1 font-mono text-[11px] font-semibold text-[#6E5347]">
                {index}
              </span>

              <div
                className={`relative flex h-10 w-full items-center justify-center rounded-lg border font-mono text-sm font-bold shadow-2xs transition-all duration-300 ${
                  isMid
                    ? "border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-400/80 ring-offset-1"
                    : isSelected
                      ? "border-[#D96B43] bg-[#FFF5F0] text-[#2C1B14] ring-2 ring-[#D96B43]/40"
                      : isLow || isHigh
                        ? "border-[#D9B8A6] bg-white text-[#2C1B14]"
                        : "border-[#EAD5C8] bg-white text-[#2C1B14] group-hover:border-[#D96B43]"
                }`}
              >
                {isMid && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 animate-pulse rounded-lg ring-2 ring-amber-400/60"
                  />
                )}
                {value}
              </div>

              {/* Pointer Badges */}
              <div className="mt-1.5 flex min-h-4 flex-wrap items-center justify-center gap-0.5">
                {isLow && (
                  <span className="rounded bg-blue-600 px-1 py-0.5 text-[9px] font-bold tracking-tight text-white uppercase">
                    low
                  </span>
                )}
                {isMid && (
                  <span className="rounded bg-[#D96B43] px-1 py-0.5 text-[9px] font-bold tracking-tight text-white uppercase">
                    mid
                  </span>
                )}
                {isHigh && (
                  <span className="rounded bg-purple-600 px-1 py-0.5 text-[9px] font-bold tracking-tight text-white uppercase">
                    high
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Tile Inspector */}
      {selectedIndex !== null && array[selectedIndex] !== undefined && (
        <div className="mt-2.5 flex items-center justify-between rounded-lg border border-[#EAD5C8] bg-white px-3 py-1.5 text-xs text-[#5B4236]">
          <span>
            Inspecting tile{" "}
            <code className="font-mono font-semibold text-[#C85B32]">
              index = {selectedIndex}
            </code>{" "}
            →{" "}
            <code className="font-mono font-semibold text-[#2C1B14]">
              array[{selectedIndex}] = {array[selectedIndex]}
            </code>
          </span>
          {onSelectIndex && (
            <button
              type="button"
              onClick={() => onSelectIndex(selectedIndex)}
              className="cursor-pointer text-[11px] font-medium text-[#6E5347] hover:text-[#2C1B14]"
            >
              Clear
            </button>
          )}
        </div>
      )}

      {/* Trace Step Controls */}
      {showTraceControls && activeStep && onStepChange && totalSteps > 0 && (
        <div className="mt-3 rounded-lg border border-[#EAD5C8] bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#2C1B14]">
              Iteration {activeStep.iteration} of {totalSteps}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={stepIndex <= 0}
                onClick={() => onStepChange(Math.max(0, stepIndex - 1))}
                className="cursor-pointer rounded-md border border-[#EAD5C8] bg-[#FDF2EC] px-2.5 py-1 text-xs font-semibold text-[#2C1B14] transition hover:bg-[#F9E6DC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={stepIndex >= totalSteps - 1}
                onClick={() =>
                  onStepChange(Math.min(totalSteps - 1, stepIndex + 1))
                }
                className="cursor-pointer rounded-md border border-[#EAD5C8] bg-[#FDF2EC] px-2.5 py-1 text-xs font-semibold text-[#2C1B14] transition hover:bg-[#F9E6DC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>

          <p className="mt-2 font-mono text-xs text-[#5B4236]">
            low = <span className="font-bold text-blue-700">{activeStep.low}</span>
            , high ={" "}
            <span className="font-bold text-purple-700">{activeStep.high}</span>
            , mid ={" "}
            <span className="font-bold text-[#C85B32]">{activeStep.mid}</span>{" "}
            → array[{activeStep.mid}] = {activeStep.value}
          </p>
          <p className="mt-1 text-xs font-medium text-[#2C1B14]">
            {activeStep.decision}
          </p>
        </div>
      )}
    </div>
  );
}
