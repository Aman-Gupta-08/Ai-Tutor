"use client";

import { BinarySearchArrayVisualizer } from "@/components/BinarySearchArrayVisualizer";
import type {
  ConceptCardData,
  ReferenceIteration,
  VisualStep,
} from "@/lib/types";

export interface VisualStepCanvasProps {
  activeTopic: ConceptCardData;
  step: VisualStep;
  selectedArrayIndex?: number | null;
  onSelectArrayIndex?: (index: number) => void;
}

export function VisualStepCanvas({
  activeTopic,
  step,
  selectedArrayIndex = null,
  onSelectArrayIndex,
}: VisualStepCanvasProps) {
  const { highlights } = step;

  if (
    highlights.kind === "array_pointers" &&
    activeTopic.array &&
    activeTopic.array.length > 0
  ) {
    const matchedIteration: ReferenceIteration | null =
      activeTopic.referenceIterations?.[step.stepNumber - 1] ??
      (highlights.low !== undefined &&
      highlights.mid !== undefined &&
      highlights.high !== undefined
        ? {
            iteration: (step.stepNumber as 1 | 2 | 3) || 1,
            low: highlights.low,
            high: highlights.high,
            mid: highlights.mid,
            value: Number(
              highlights.inspectedValue ?? activeTopic.array[highlights.mid] ?? 0
            ),
            decision: step.description,
          }
        : null);

    return (
      <div className="space-y-2.5">
        <div className="overflow-x-auto touch-pan-x pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="min-w-[520px] sm:min-w-0">
            <BinarySearchArrayVisualizer
              array={activeTopic.array}
              selectedIndex={selectedArrayIndex}
              onSelectIndex={onSelectArrayIndex}
              activeStep={matchedIteration}
            />
          </div>
        </div>
        <p className="text-[11px] font-medium text-[#6E5347] lg:hidden">
          ↔ Swipe horizontally to inspect all array indices
        </p>
        <div className="rounded-xl border border-[#EAD5C8] bg-[#FFF5F0] p-3">
          <p className="text-xs font-bold text-[#2C1B14]">
            Step {step.stepNumber}: {step.title}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#5B4236]">
            {step.description}
          </p>
        </div>
      </div>
    );
  }

  if (highlights.kind === "equation") {
    return (
      <div className="rounded-xl border border-[#EAD5C8] bg-gradient-to-br from-[#F9E6DC]/70 to-[#FFF5F0] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#D96B43]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#C85B32]">
            Step {step.stepNumber} · Equation State
          </span>
          {highlights.rule && (
            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
              {highlights.rule}
            </span>
          )}
        </div>
        <h4 className="mt-2.5 text-sm font-bold text-[#2C1B14]">{step.title}</h4>

        <div className="mt-3 overflow-x-auto touch-pan-x pb-1">
          <div className="grid min-w-[260px] grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
            <div className="rounded-lg border border-[#EAD5C8] bg-white px-3 py-2 font-mono text-xs break-words text-[#5B4236]">
              <span className="block text-[10px] font-semibold text-[#9A7F72] uppercase">
                Before
              </span>
              {highlights.before ?? "Initial expression"}
            </div>
            <span
              aria-hidden="true"
              className="text-center font-mono text-sm font-bold text-[#D96B43]"
            >
              →
            </span>
            <div className="rounded-lg border border-[#D96B43]/40 bg-[#FDF2EC] px-3 py-2 font-mono text-xs font-bold break-words text-[#2C1B14]">
              <span className="block text-[10px] font-semibold text-[#C85B32] uppercase">
                Transformed
              </span>
              {highlights.after ?? "Result"}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#5B4236]">
          {step.description}
        </p>
      </div>
    );
  }

  if (highlights.kind === "reaction") {
    return (
      <div className="rounded-xl border border-teal-200 bg-gradient-to-br from-teal-50/70 to-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-900">
            Step {step.stepNumber} · Reaction Transition
          </span>
          {highlights.conditions && (
            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
              {highlights.conditions}
            </span>
          )}
        </div>
        <h4 className="mt-2.5 text-sm font-bold text-[#2C1B14]">{step.title}</h4>

        <div className="mt-3 overflow-x-auto touch-pan-x pb-1">
          <div className="grid min-w-[260px] grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
            <div className="rounded-lg border border-[#EAD5C8] bg-white px-3 py-2 font-mono text-xs break-words text-[#2C1B14]">
              <span className="block text-[10px] font-semibold text-[#9A7F72] uppercase">
                Reactants / Input
              </span>
              {highlights.reactants ?? "Reactants"}
            </div>
            <span
              aria-hidden="true"
              className="text-center font-mono text-sm font-bold text-teal-700"
            >
              ⟶
            </span>
            <div className="rounded-lg border border-teal-300 bg-teal-50 px-3 py-2 font-mono text-xs font-bold break-words text-teal-950">
              <span className="block text-[10px] font-semibold text-teal-700 uppercase">
                Products / Yield
              </span>
              {highlights.products ?? "Products"}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#5B4236]">
          {step.description}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#EAD5C8] bg-gradient-to-br from-[#F9E6DC]/60 to-[#FFF5F0] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-[#D96B43]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#C85B32]">
          Step {step.stepNumber} · Concept Node
        </span>
        {highlights.stageOrDate && (
          <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-[#5B4236] ring-1 ring-[#EAD5C8]">
            {highlights.stageOrDate}
          </span>
        )}
      </div>

      <h4 className="mt-2.5 text-sm font-bold text-[#2C1B14]">{step.title}</h4>

      {(highlights.nodeLabel || highlights.relation) && (
        <div className="mt-3 rounded-lg border border-[#EAD5C8] bg-white p-3">
          {highlights.nodeLabel && (
            <p className="font-mono text-xs font-bold text-[#2C1B14]">
              {highlights.nodeLabel}
            </p>
          )}
          {highlights.relation && (
            <p className="mt-1 text-xs font-medium text-[#C85B32]">
              ↳ {highlights.relation}
            </p>
          )}
        </div>
      )}

      <p className="mt-3 text-xs leading-relaxed text-[#5B4236]">
        {step.description}
      </p>
    </div>
  );
}
