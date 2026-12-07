"use client";

import { useEffect, useState } from "react";
import { BinarySearchArrayVisualizer } from "@/components/BinarySearchArrayVisualizer";
import type { ConceptCardData, WhiteboardData } from "@/lib/types";

export interface WhiteboardPaneProps {
  activeTopic: ConceptCardData;
  userNotes?: string;
  whiteboardData: WhiteboardData | null;
  isWhiteboardOpen: boolean;
  onOpenWhiteboard: () => void;
  onSimilarQuestion: () => void;
  isLoadingTool: boolean;
  autoRevealed: boolean;
  highlightPulse?: number;
}

const MODE_LABELS: Record<WhiteboardData["mode"], string> = {
  code_trace: "Code & Dry-Run Trace",
  formula: "Step-by-Step Formula",
  diagram: "Visual Diagram",
  concept_map: "Concept Map",
};

export function WhiteboardPane({
  activeTopic,
  userNotes = "",
  whiteboardData,
  isWhiteboardOpen,
  onOpenWhiteboard,
  onSimilarQuestion,
  isLoadingTool,
  autoRevealed,
  highlightPulse = 0,
}: WhiteboardPaneProps) {
  const [showNotes, setShowNotes] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [selectedArrayIndex, setSelectedArrayIndex] = useState<number | null>(
    null
  );

  const steps = whiteboardData?.steps ?? [];
  const totalSteps = steps.length;
  const clampedStepIndex = Math.min(stepIndex, Math.max(0, totalSteps - 1));
  const currentStep = steps[clampedStepIndex] ?? null;

  useEffect(() => {
    setStepIndex(0);
    setSelectedArrayIndex(null);
    setShowAllSteps(autoRevealed);
  }, [activeTopic.id, whiteboardData, autoRevealed]);

  const hasNotes =
    activeTopic.learningNotes.length > 0 || userNotes.trim().length > 0;
  const totalNotesCount =
    activeTopic.learningNotes.length + (userNotes.trim() ? 1 : 0);

  return (
    <div className="min-w-0 space-y-5">
      {/* Card 1: Active Question & Collapsible Notes */}
      <section
        aria-labelledby="active-question-heading"
        className="rounded-3xl border border-[#D7E8E0] bg-white p-5 shadow-[0_12px_36px_rgba(19,58,44,0.06)] md:p-6"
      >
        <div className="flex flex-col gap-3 border-b border-[#D7E8E0]/80 pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center rounded-full border border-[#D7E8E0] bg-[#EDF6F2] px-3 py-1 text-xs font-bold text-[#247A57]">
              {activeTopic.subject ?? "Custom Notes"}
            </span>
            <h2
              id="active-question-heading"
              className="mt-2.5 text-lg font-extrabold tracking-tight text-[#14241E] sm:text-xl"
            >
              {activeTopic.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#4B6158]">
              {activeTopic.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onSimilarQuestion}
            disabled={isLoadingTool}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D7E8E0] bg-[#EDF6F2] px-4 py-2 text-xs font-bold text-[#133A2C] transition hover:border-[#247A57] hover:bg-[#E8F5EF] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoadingTool
              ? "Generating..."
              : "🔁 Give Similar / Related Question"}
          </button>
        </div>

        {/* Active Practice Question */}
        <div className="mt-4 rounded-2xl border border-[#D7E8E0] bg-[#F3F9F6] p-4 sm:p-5">
          <p className="text-[11px] font-extrabold tracking-wider text-[#247A57] uppercase">
            Active Practice Question
          </p>
          <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed font-semibold text-[#14241E] sm:text-[15px]">
            {activeTopic.practiceQuestion}
          </p>
          {activeTopic.formula && (
            <p className="mt-3 inline-block rounded-xl border border-[#D7E8E0] bg-white px-3 py-1.5 font-mono text-xs font-semibold text-[#133A2C]">
              Formula: {activeTopic.formula}
            </p>
          )}
        </div>

        {/* Interactive Array Strip when applicable */}
        {activeTopic.array && activeTopic.array.length > 0 && (
          <div className="mt-4">
            <div className="overflow-x-auto touch-pan-x pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="min-w-[480px] sm:min-w-0">
                <BinarySearchArrayVisualizer
                  array={activeTopic.array}
                  selectedIndex={selectedArrayIndex}
                  onSelectIndex={(idx) =>
                    setSelectedArrayIndex((prev) => (prev === idx ? null : idx))
                  }
                  activeStep={null}
                />
              </div>
            </div>
            <p className="mt-1 text-[11px] text-[#4B6158] lg:hidden">
              Swipe array horizontally to inspect any index
            </p>
          </div>
        )}

        {/* Collapsible My Topic Notes Drawer */}
        {hasNotes && (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowNotes((prev) => !prev)}
              aria-expanded={showNotes}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#D7E8E0] bg-white px-4 py-2 text-xs font-bold text-[#133A2C] transition hover:border-[#247A57] hover:bg-[#EDF6F2]"
            >
              <span>
                {showNotes ? "Hide My Topic Notes ▲" : "My Topic Notes ▼"}
              </span>
              <span className="rounded-full bg-[#E8F5EF] px-2 py-0.5 text-[10px] font-bold text-[#247A57]">
                {totalNotesCount}
              </span>
            </button>

            {showNotes && (
              <div className="animate-message-in mt-3 space-y-3 rounded-2xl border border-[#D7E8E0] bg-[#F3F9F6] p-4">
                {userNotes.trim() && (
                  <div className="rounded-xl border border-[#EFE0BE] bg-[#FDF6E9] p-3.5">
                    <p className="text-[11px] font-extrabold tracking-wider text-[#133A2C] uppercase">
                      Your Pasted Notes
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-[#14241E]">
                      {userNotes}
                    </p>
                  </div>
                )}

                {activeTopic.learningNotes.length > 0 && (
                  <div>
                    <p className="text-[11px] font-extrabold tracking-wider text-[#247A57] uppercase">
                      Key Study Notes
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#14241E] sm:text-sm">
                      {activeTopic.learningNotes.map((note, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#247A57]"
                          />
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Card 2: Interactive Step-by-Step Whiteboard */}
      <section
        key={highlightPulse}
        aria-labelledby="whiteboard-heading"
        className={`rounded-3xl border bg-white p-5 transition-all duration-300 md:p-6 ${
          isWhiteboardOpen || autoRevealed
            ? "border-[#247A57] shadow-[0_16px_44px_rgba(36,122,87,0.12)] ring-1 ring-[#247A57]/25"
            : "border-[#D7E8E0] shadow-[0_12px_36px_rgba(19,58,44,0.06)]"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D7E8E0]/80 pb-3.5">
          <div>
            <h2
              id="whiteboard-heading"
              className="text-base font-extrabold text-[#14241E] sm:text-lg"
            >
              ✏️ Interactive Whiteboard
            </h2>
            <p className="mt-0.5 text-xs text-[#4B6158]">
              {whiteboardData
                ? `${MODE_LABELS[whiteboardData.mode]} · ${whiteboardData.title}`
                : "Visual step-by-step diagrams, dry-runs, and formulas"}
            </p>
          </div>

          {autoRevealed ? (
            <span className="inline-flex items-center rounded-full border border-[#247A57]/40 bg-[#E8F5EF] px-3 py-1 text-[11px] font-bold text-[#133A2C]">
              Auto-Revealed Solution
            </span>
          ) : isWhiteboardOpen && whiteboardData ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5E3D4] bg-[#E8F5EF] px-3 py-1 text-[11px] font-bold text-[#247A57]">
              <span className="h-2 w-2 rounded-full bg-[#247A57]" />
              Whiteboard Active
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-[#D7E8E0] bg-[#F3F9F6] px-3 py-1 text-[11px] font-semibold text-[#4B6158]">
              Spoiler Guard Ready
            </span>
          )}
        </div>

        {!isWhiteboardOpen || !whiteboardData || totalSteps === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[#D7E8E0] bg-[#F3F9F6] p-6 text-center">
            <p className="text-sm font-extrabold text-[#14241E]">
              Whiteboard is ready for &ldquo;{activeTopic.title}&rdquo;
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#4B6158]">
              Submit your answer on the right, or click{" "}
              <strong className="text-[#247A57]">✏️ Explain Me</strong> anytime
              to draw visual diagrams and dry-runs here. After 3 hints, the full
              worked solution reveals automatically.
            </p>
            <button
              type="button"
              onClick={onOpenWhiteboard}
              className="mt-4 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-[#D7E8E0] bg-white px-5 py-2 text-xs font-bold text-[#133A2C] transition hover:border-[#247A57] hover:bg-[#E8F5EF]"
            >
              Show Full Whiteboard Preview
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Step Navigation Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {!showAllSteps && (
                  <>
                    <button
                      type="button"
                      disabled={clampedStepIndex <= 0}
                      onClick={() =>
                        setStepIndex((prev) => Math.max(0, prev - 1))
                      }
                      className="min-h-11 cursor-pointer rounded-full border border-[#D7E8E0] bg-[#F3F9F6] px-4 py-2 text-xs font-bold text-[#14241E] transition hover:bg-[#EDF6F2] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ← Previous Step
                    </button>
                    <button
                      type="button"
                      disabled={clampedStepIndex >= totalSteps - 1}
                      onClick={() =>
                        setStepIndex((prev) =>
                          Math.min(totalSteps - 1, prev + 1)
                        )
                      }
                      className="min-h-11 cursor-pointer rounded-full bg-[#133A2C] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1E5641] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next Step →
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setShowAllSteps((prev) => !prev)}
                  className="min-h-11 cursor-pointer rounded-full border border-[#D7E8E0] bg-white px-4 py-2 text-xs font-bold text-[#247A57] transition hover:border-[#247A57] hover:bg-[#EDF6F2]"
                >
                  {showAllSteps
                    ? "Step-by-Step View"
                    : `Show Full Whiteboard (${totalSteps} steps)`}
                </button>
              </div>

              {!showAllSteps && (
                <span className="rounded-full bg-[#EDF6F2] px-3 py-1 font-mono text-xs font-bold text-[#133A2C]">
                  Step {clampedStepIndex + 1} / {totalSteps}
                </span>
              )}
            </div>

            {/* Step Cards */}
            <div className="space-y-3">
              {(showAllSteps ? steps : currentStep ? [currentStep] : []).map(
                (step) => (
                  <div
                    key={step.stepNumber}
                    className="animate-message-in rounded-2xl border border-[#D7E8E0] bg-[#F3F9F6] p-4 sm:p-5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#133A2C] px-2 font-mono text-[11px] font-bold text-white">
                        {step.stepNumber}
                      </span>
                      <h3 className="text-sm font-extrabold text-[#14241E]">
                        {step.heading}
                      </h3>
                    </div>

                    <pre className="mt-3 overflow-x-auto rounded-xl border border-[#D7E8E0] bg-white p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#14241E]">
                      {step.visualBox}
                    </pre>

                    <p className="mt-3 text-xs leading-relaxed text-[#4B6158] sm:text-sm">
                      {step.explanation}
                    </p>
                  </div>
                )
              )}
            </div>

            {/* Final Takeaway Banner */}
            {whiteboardData.finalTakeaway && (
              <div className="rounded-2xl border border-[#C5E3D4] bg-[#E8F5EF] p-4">
                <p className="text-[11px] font-extrabold tracking-wider text-[#133A2C] uppercase">
                  Key Takeaway
                </p>
                <p className="mt-1 text-xs leading-relaxed font-semibold text-[#14241E] sm:text-sm">
                  {whiteboardData.finalTakeaway}
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
