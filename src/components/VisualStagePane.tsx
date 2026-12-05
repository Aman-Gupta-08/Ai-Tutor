"use client";

import { useEffect, useMemo, useState } from "react";
import { BinarySearchArrayVisualizer } from "@/components/BinarySearchArrayVisualizer";
import type {
  ChatMessage,
  ConceptCardData,
  ConceptCheckpoint,
  ReferenceIteration,
  VisualStep,
} from "@/lib/types";

interface VisualStagePaneProps {
  activeTopic: ConceptCardData;
  isCompleted: boolean;
  draftMessage: string;
  messages: readonly ChatMessage[];
}

const STOPWORDS = new Set([
  "that",
  "this",
  "with",
  "from",
  "when",
  "then",
  "each",
  "both",
  "into",
  "using",
  "what",
  "which",
  "where",
  "about",
  "after",
  "before",
  "explain",
  "show",
  "cover",
  "value",
]);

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
        checked ? "scale-110 text-emerald-600" : "scale-100 text-slate-400"
      }`}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function LockBadgeIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5 shrink-0"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function matchesCheckpoint(
  checkpoint: ConceptCheckpoint,
  text: string,
  activeTopic: ConceptCardData
): boolean {
  const normalized = text.toLowerCase();
  if (!normalized.trim()) {
    return false;
  }

  if (activeTopic.id === "binary-search") {
    switch (checkpoint.id) {
      case "initial_bounds":
        return (
          /low\s*=?\s*0/.test(normalized) &&
          (/high\s*=?\s*8/.test(normalized) ||
            /0\s*(to|-|\.\.)\s*8/.test(normalized))
        );
      case "mid_formula":
        return (
          /\bmid\b/.test(normalized) &&
          (/(low\s*\+\s*high)\s*\/\s*2/.test(normalized) ||
            /floor/.test(normalized) ||
            /mid\s*=?\s*4/.test(normalized))
        );
      case "boundary_updates":
        return (
          /low\s*=\s*(mid\s*\+\s*1|5)/.test(normalized) ||
          /high\s*=\s*(mid\s*-\s*1|5)/.test(normalized)
        );
      case "iteration_trace":
        return (
          (/\b4\b/.test(normalized) &&
            /\b6\b/.test(normalized) &&
            /\b5\b/.test(normalized)) ||
          (/\b23\b/.test(normalized) &&
            /\b38\b/.test(normalized) &&
            /\b31\b/.test(normalized))
        );
      case "final_outcome":
        return (
          /(index\s*(is|=|:|at)?\s*5|at\s*5\b)/.test(normalized) &&
          (/3\s*(middle|elements?|steps?|iterations?|checks?|inspections?)/.test(
            normalized
          ) ||
            /inspected\s*3/.test(normalized))
        );
    }
  }

  const keywords = `${checkpoint.title} ${checkpoint.description}`
    .toLowerCase()
    .replace(/[^a-z0-9_@^]+/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 4 && !STOPWORDS.has(word));

  const uniqueKeywords = Array.from(new Set(keywords));
  if (uniqueKeywords.length === 0) {
    return false;
  }

  const hits = uniqueKeywords.filter((kw) => normalized.includes(kw)).length;
  return hits >= Math.min(2, uniqueKeywords.length);
}

interface VisualStepCanvasProps {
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

  // DSA & Coding array pointer visualization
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
        <BinarySearchArrayVisualizer
          array={activeTopic.array}
          selectedIndex={selectedArrayIndex}
          onSelectIndex={onSelectArrayIndex}
          activeStep={matchedIteration}
        />
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="text-xs font-bold text-slate-900">
            Step {step.stepNumber}: {step.title}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-700">
            {step.description}
          </p>
        </div>
      </div>
    );
  }

  // Mathematics / Physics equation state transition card
  if (highlights.kind === "equation") {
    return (
      <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 to-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
            Step {step.stepNumber} · Equation State
          </span>
          {highlights.rule && (
            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
              {highlights.rule}
            </span>
          )}
        </div>
        <h4 className="mt-2.5 text-sm font-bold text-slate-900">{step.title}</h4>

        <div className="mt-3 grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-700">
            <span className="block text-[10px] font-semibold text-slate-400 uppercase">
              Before
            </span>
            {highlights.before ?? "Initial expression"}
          </div>
          <span
            aria-hidden="true"
            className="text-center font-mono text-sm font-bold text-indigo-600"
          >
            →
          </span>
          <div className="rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-2 font-mono text-xs font-bold text-indigo-950">
            <span className="block text-[10px] font-semibold text-indigo-600 uppercase">
              Transformed
            </span>
            {highlights.after ?? "Result"}
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-700">
          {step.description}
        </p>
      </div>
    );
  }

  // Chemistry reaction step card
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
        <h4 className="mt-2.5 text-sm font-bold text-slate-900">{step.title}</h4>

        <div className="mt-3 grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-800">
            <span className="block text-[10px] font-semibold text-slate-400 uppercase">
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
          <div className="rounded-lg border border-teal-300 bg-teal-50 px-3 py-2 font-mono text-xs font-bold text-teal-950">
            <span className="block text-[10px] font-semibold text-teal-700 uppercase">
              Products / Yield
            </span>
            {highlights.products ?? "Products"}
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-700">
          {step.description}
        </p>
      </div>
    );
  }

  // Biology / History / Geography / Stack / Custom concept-node & timeline card
  return (
    <div className="rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50/70 to-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-900">
          Step {step.stepNumber} · Concept Node
        </span>
        {highlights.stageOrDate && (
          <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200">
            {highlights.stageOrDate}
          </span>
        )}
      </div>

      <h4 className="mt-2.5 text-sm font-bold text-slate-900">{step.title}</h4>

      {(highlights.nodeLabel || highlights.relation) && (
        <div className="mt-3 rounded-lg border border-sky-200 bg-white p-3">
          {highlights.nodeLabel && (
            <p className="font-mono text-xs font-bold text-sky-950">
              {highlights.nodeLabel}
            </p>
          )}
          {highlights.relation && (
            <p className="mt-1 text-xs font-medium text-indigo-700">
              ↳ {highlights.relation}
            </p>
          )}
        </div>
      )}

      <p className="mt-3 text-xs leading-relaxed text-slate-700">
        {step.description}
      </p>
    </div>
  );
}

export function VisualStagePane({
  activeTopic,
  isCompleted,
  draftMessage,
  messages,
}: VisualStagePaneProps) {
  const [selectedArrayIndex, setSelectedArrayIndex] = useState<number | null>(
    null
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const visualSteps = activeTopic.visualSteps ?? [];
  const totalSteps = visualSteps.length;

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
    setSelectedArrayIndex(null);
  }, [activeTopic.id, isCompleted]);

  useEffect(() => {
    if (!isCompleted || !isPlaying || totalSteps <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);

    return () => clearInterval(timer);
  }, [isCompleted, isPlaying, totalSteps]);

  const combinedLearnerText = useMemo(() => {
    const priorLearnerText = messages
      .filter((m) => m.role === "learner")
      .map((m) => m.content)
      .join(" ");
    return `${priorLearnerText} ${draftMessage}`.trim();
  }, [messages, draftMessage]);

  const checkpointMatches = useMemo(
    () =>
      activeTopic.checkpoints.map((cp) =>
        matchesCheckpoint(cp, combinedLearnerText, activeTopic)
      ),
    [activeTopic, combinedLearnerText]
  );

  const matchedCount = checkpointMatches.filter(Boolean).length;
  const currentStep = visualSteps[stepIndex] ?? null;

  function handleTileSelect(index: number) {
    setSelectedArrayIndex((prev) => (prev === index ? null : index));
  }

  return (
    <aside
      aria-label="AlgoVision Stage and Study Context Card"
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {/* Context Card Header */}
      <div className="border-b border-slate-100 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/70">
            {activeTopic.subject ?? "Custom Notes"}
          </span>
          {activeTopic.target !== undefined && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                Target: {activeTopic.target}
              </span>
              {activeTopic.timeComplexity && (
                <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                  {activeTopic.timeComplexity}
                </span>
              )}
              {activeTopic.spaceComplexity && (
                <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                  Space: {activeTopic.spaceComplexity}
                </span>
              )}
            </div>
          )}
        </div>

        <h2 className="mt-2.5 text-xl font-bold tracking-tight text-slate-900">
          {activeTopic.title}
        </h2>
        <p className="mt-1 text-sm text-slate-600">{activeTopic.subtitle}</p>
      </div>

      {/* Problem Statement */}
      <section aria-labelledby="active-problem-heading">
        <h3
          id="active-problem-heading"
          className="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase"
        >
          Active Practice Problem
        </h3>
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 text-sm leading-relaxed text-slate-800">
          {activeTopic.practiceQuestion}
        </div>
        {activeTopic.formula && (
          <p className="mt-2 rounded-lg bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-700 ring-1 ring-slate-200">
            Formula: {activeTopic.formula}
          </p>
        )}
      </section>

      {/* AlgoVision Step-by-Step Visualizer + Spoiler-Guard Playback Dock */}
      <section aria-labelledby="algovision-stage-heading">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h3
            id="algovision-stage-heading"
            className="text-xs font-semibold tracking-wider text-slate-500 uppercase"
          >
            AlgoVision Visual Stage
          </h3>
          {isCompleted ? (
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
              Playback Unlocked
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              <LockBadgeIcon />
              Spoiler Guard Active
            </span>
          )}
        </div>

        {!isCompleted ? (
          <div className="space-y-2.5">
            {activeTopic.array && activeTopic.array.length > 0 ? (
              <BinarySearchArrayVisualizer
                array={activeTopic.array}
                selectedIndex={selectedArrayIndex}
                onSelectIndex={handleTileSelect}
                activeStep={null}
              />
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
                <p className="font-semibold text-slate-800">
                  Initial Problem State Ready
                </p>
                <p className="mt-1">
                  Reason through the problem in the Socratic Tutor on the right
                  using the notes and checkpoints below.
                </p>
              </div>
            )}

            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs font-medium text-amber-900">
              <LockBadgeIcon />
              <span>
                Complete your 3-turn attempt or click{" "}
                <strong>Show Solution</strong> to unlock full step playback.
              </span>
            </div>
          </div>
        ) : currentStep ? (
          <div className="space-y-3">
            <VisualStepCanvas
              activeTopic={activeTopic}
              step={currentStep}
              selectedArrayIndex={selectedArrayIndex}
              onSelectArrayIndex={handleTileSelect}
            />

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={stepIndex <= 0}
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIndex((prev) => Math.max(0, prev - 1));
                    }}
                    className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={totalSteps <= 1}
                    onClick={() => {
                      if (!isPlaying && stepIndex >= totalSteps - 1) {
                        setStepIndex(0);
                      }
                      setIsPlaying((prev) => !prev);
                    }}
                    className="cursor-pointer rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isPlaying ? "Pause" : "Play"}
                  </button>
                  <button
                    type="button"
                    disabled={stepIndex >= totalSteps - 1}
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIndex((prev) =>
                        Math.min(totalSteps - 1, prev + 1)
                      );
                    }}
                    className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIndex(0);
                    }}
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Reset
                  </button>
                </div>

                <span className="font-mono text-xs font-semibold text-slate-700">
                  Step {stepIndex + 1} / {totalSteps}
                </span>
              </div>

              {totalSteps > 1 && (
                <div className="mt-2.5 flex items-center gap-3">
                  <label htmlFor="algovision-scrubber" className="sr-only">
                    Scrub visual step timeline
                  </label>
                  <input
                    id="algovision-scrubber"
                    type="range"
                    min={0}
                    max={totalSteps - 1}
                    value={stepIndex}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setStepIndex(Number(e.target.value));
                    }}
                    className="h-1.5 w-full cursor-pointer accent-indigo-600"
                  />
                </div>
              )}
            </div>
          </div>
        ) : null}
      </section>

      {/* Learning Notes */}
      <section aria-labelledby="learning-notes-heading">
        <h3
          id="learning-notes-heading"
          className="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase"
        >
          Study Notes
        </h3>
        <ul className="space-y-1.5 text-sm leading-relaxed text-slate-700">
          {activeTopic.learningNotes.map((note, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500"
              />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Live Interactive Checkpoint Tracker */}
      <section aria-labelledby="checkpoints-heading">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h3
            id="checkpoints-heading"
            className="text-xs font-semibold tracking-wider text-slate-500 uppercase"
          >
            Checkpoint Self-Check
          </h3>
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
            {matchedCount} / {activeTopic.checkpoints.length} covered
          </span>
        </div>

        <ol className="space-y-2">
          {activeTopic.checkpoints.map((cp, idx) => {
            const isMatched = checkpointMatches[idx];
            return (
              <li
                key={cp.id}
                className={`rounded-xl border p-3 transition-all duration-300 ${
                  isMatched
                    ? "border-emerald-300 bg-emerald-50/70 shadow-2xs"
                    : "border-slate-200 bg-slate-50/70"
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
                          isMatched ? "text-emerald-950" : "text-slate-900"
                        }`}
                      >
                        {idx + 1}. {cp.title}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isMatched
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200/70 text-slate-600"
                        }`}
                      >
                        {isMatched ? "Covered" : "Pending"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      {cp.description}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </aside>
  );
}
