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
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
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
              className={`group flex flex-col items-center rounded-lg p-1 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                onSelectIndex ? "cursor-pointer" : "cursor-default"
              } ${isEliminated ? "scale-95 opacity-35" : "opacity-100"}`}
            >
              <span className="mb-1 font-mono text-[11px] font-semibold text-slate-500">
                {index}
              </span>

              <div
                className={`relative flex h-10 w-full items-center justify-center rounded-lg border font-mono text-sm font-bold shadow-2xs transition-all duration-300 ${
                  isMid
                    ? "border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-400/80 ring-offset-1"
                    : isSelected
                      ? "border-indigo-500 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-300"
                      : isLow || isHigh
                        ? "border-slate-400 bg-white text-slate-900"
                        : "border-slate-200 bg-white text-slate-900 group-hover:border-slate-400"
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
                  <span className="rounded bg-amber-500 px-1 py-0.5 text-[9px] font-bold tracking-tight text-white uppercase">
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
        <div className="mt-2.5 flex items-center justify-between rounded-lg border border-indigo-100 bg-white px-3 py-1.5 text-xs text-slate-700">
          <span>
            Inspecting tile{" "}
            <code className="font-mono font-semibold text-indigo-700">
              index = {selectedIndex}
            </code>{" "}
            →{" "}
            <code className="font-mono font-semibold text-slate-900">
              array[{selectedIndex}] = {array[selectedIndex]}
            </code>
          </span>
          {onSelectIndex && (
            <button
              type="button"
              onClick={() => onSelectIndex(selectedIndex)}
              className="cursor-pointer text-[11px] font-medium text-slate-500 hover:text-slate-800"
            >
              Clear
            </button>
          )}
        </div>
      )}

      {/* Trace Step Controls */}
      {showTraceControls && activeStep && onStepChange && totalSteps > 0 && (
        <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-900">
              Iteration {activeStep.iteration} of {totalSteps}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={stepIndex <= 0}
                onClick={() => onStepChange(Math.max(0, stepIndex - 1))}
                className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={stepIndex >= totalSteps - 1}
                onClick={() =>
                  onStepChange(Math.min(totalSteps - 1, stepIndex + 1))
                }
                className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>

          <p className="mt-2 font-mono text-xs text-slate-700">
            low = <span className="font-bold text-blue-700">{activeStep.low}</span>
            , high ={" "}
            <span className="font-bold text-purple-700">{activeStep.high}</span>
            , mid ={" "}
            <span className="font-bold text-amber-700">{activeStep.mid}</span>{" "}
            → array[{activeStep.mid}] = {activeStep.value}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-800">
            {activeStep.decision}
          </p>
        </div>
      )}
    </div>
  );
}
