"use client";

import { useEffect, useState } from "react";
import { SubjectWhiteboardVisualizer } from "@/components/SubjectWhiteboardVisualizer";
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
  isAiGeneratedBoard?: boolean;
  highlightPulse?: number;
}

export function WhiteboardPane({
  activeTopic,
  userNotes = "",
  whiteboardData,
  isWhiteboardOpen,
  onOpenWhiteboard,
  onSimilarQuestion,
  isLoadingTool,
  autoRevealed,
  isAiGeneratedBoard = false,
  highlightPulse = 0,
}: WhiteboardPaneProps) {
  const [showNotes, setShowNotes] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [selectedTileIndex, setSelectedTileIndex] = useState<number | null>(
    null
  );

  const steps = whiteboardData?.steps ?? [];
  const totalSteps = steps.length;
  const clampedStepIndex = Math.min(stepIndex, Math.max(0, totalSteps - 1));
  const currentStep = steps[clampedStepIndex] ?? null;

  useEffect(() => {
    setStepIndex(0);
    setSelectedTileIndex(null);
    setShowAllSteps(autoRevealed);
  }, [activeTopic.id, whiteboardData, autoRevealed]);

  const hasNotes =
    activeTopic.learningNotes.length > 0 || userNotes.trim().length > 0;
  const totalNotesCount =
    activeTopic.learningNotes.length + (userNotes.trim() ? 1 : 0);

  return (
    <div className="min-w-0 space-y-4">
      {/* Card 1: Active Practice Question & My Topic Notes */}
      <section
        aria-labelledby="active-question-heading"
        className="rounded-3xl border border-[#D7E8E0] bg-white p-5 shadow-[0_12px_36px_rgba(19,58,44,0.05)] md:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-[#C5E3D4] bg-[#E8F5EF] px-3 py-1 text-xs font-extrabold text-[#247A57]">
              {activeTopic.subject ?? "Custom Notes"}
            </span>
            <span className="text-xs font-semibold text-[#4B6158]">
              Active Practice Question
            </span>
          </div>

          <button
            type="button"
            onClick={onSimilarQuestion}
            disabled={isLoadingTool}
            className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#D7E8E0] bg-white px-3.5 py-1.5 text-xs font-bold text-[#14241E] transition hover:border-[#247A57] hover:bg-[#EDF6F2] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">↻</span>
            <span>{isLoadingTool ? "Generating..." : "Similar Question"}</span>
          </button>
        </div>

        <h2
          id="active-question-heading"
          className="mt-3 text-xl font-extrabold tracking-tight text-[#14241E] sm:text-[1.35rem]"
        >
          {activeTopic.title}
        </h2>

        {/* Active Practice Question Container */}
        <div className="mt-3.5 rounded-2xl border border-[#E3EFE9] bg-[#F3F9F6] p-4">
          <p className="whitespace-pre-wrap text-sm leading-relaxed font-medium text-[#14241E] sm:text-[15px]">
            {activeTopic.practiceQuestion}
          </p>
          {activeTopic.formula && (
            <p className="mt-2.5 inline-block rounded-lg border border-[#D7E8E0] bg-white px-3 py-1 font-mono text-xs font-semibold text-[#133A2C]">
              Formula: {activeTopic.formula}
            </p>
          )}
        </div>

        {/* Full-Width Collapsible My Topic Notes Accordion Bar */}
        {hasNotes && (
          <div className="mt-3.5">
            <button
              type="button"
              onClick={() => setShowNotes((prev) => !prev)}
              aria-expanded={showNotes}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#D7E8E0] bg-white px-4 py-2.5 text-xs font-bold text-[#14241E] transition hover:border-[#247A57] hover:bg-[#F3F9F6]"
            >
              <span className="inline-flex items-center gap-2">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="text-[#247A57]"
                >
                  <path
                    d="M14 3H7C5.9 3 5 3.9 5 5V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V8L14 3Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 13H15M9 16.5H13"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <span>My Topic Notes</span>
                <span className="rounded-full bg-[#EDF6F2] px-2 py-0.5 text-[10px] font-bold text-[#247A57]">
                  {totalNotesCount}
                </span>
              </span>
              <span className="text-xs text-[#4B6158]">
                {showNotes ? "▲" : "▾"}
              </span>
            </button>

            {showNotes && (
              <div className="animate-message-in mt-2.5 space-y-3 rounded-2xl border border-[#D7E8E0] bg-[#F3F9F6] p-4">
                {userNotes.trim() && (
                  <div className="rounded-xl border border-[#EFE0BE] bg-[#FDF6E9] p-3">
                    <p className="text-[11px] font-extrabold tracking-wider text-[#133A2C] uppercase">
                      Your Pasted Notes
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-[#14241E]">
                      {userNotes}
                    </p>
                  </div>
                )}

                {activeTopic.learningNotes.length > 0 && (
                  <ul className="space-y-1.5 text-xs leading-relaxed text-[#14241E] sm:text-[13px]">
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
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Card 2: Interactive Whiteboard with Graph-Paper Canvas for Every Subject */}
      <section
        key={highlightPulse}
        aria-labelledby="whiteboard-heading"
        className={`rounded-3xl border bg-white p-5 transition-all duration-300 md:p-6 ${
          highlightPulse > 0 || autoRevealed
            ? "border-[#247A57] shadow-[0_16px_44px_rgba(36,122,87,0.12)] ring-1 ring-[#247A57]/25"
            : "border-[#D7E8E0] shadow-[0_12px_36px_rgba(19,58,44,0.05)]"
        }`}
      >
        {/* Top Row: Icon + Interactive Whiteboard + Step Counter Pill */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#C5E3D4] bg-[#E8F5EF] text-[#247A57]">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 17L10 11L14 15L20 9"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="20" cy="9" r="2" fill="currentColor" />
              </svg>
            </span>
            <h2
              id="whiteboard-heading"
              className="text-base font-extrabold tracking-tight text-[#14241E] sm:text-lg"
            >
              Interactive Whiteboard
            </h2>
            {totalSteps > 0 && (
              <span className="rounded-full border border-[#C5E3D4] bg-[#E8F5EF] px-2.5 py-0.5 text-[11px] font-bold text-[#247A57]">
                {showAllSteps
                  ? `All ${totalSteps} Steps`
                  : `Step ${clampedStepIndex + 1} of ${totalSteps}`}
              </span>
            )}
          </div>

          {autoRevealed && (
            <span className="inline-flex items-center rounded-full bg-[#133A2C] px-3 py-1 text-[11px] font-bold text-white">
              Auto-Revealed Solution
            </span>
          )}
        </div>

        {/* Stepper Pill Row: Previous / Next Step / Show All */}
        {whiteboardData && totalSteps > 0 && isWhiteboardOpen ? (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {!showAllSteps && (
                <>
                  <button
                    type="button"
                    disabled={clampedStepIndex <= 0}
                    onClick={() =>
                      setStepIndex((prev) => Math.max(0, prev - 1))
                    }
                    className="min-h-9 cursor-pointer rounded-full border border-[#D7E8E0] bg-white px-4 py-1.5 text-xs font-bold text-[#14241E] transition hover:bg-[#F3F9F6] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={clampedStepIndex >= totalSteps - 1}
                    onClick={() =>
                      setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1))
                    }
                    className="min-h-9 cursor-pointer rounded-full bg-[#133A2C] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#1E5641] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next Step
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setShowAllSteps((prev) => !prev)}
                className="min-h-9 cursor-pointer rounded-full border border-[#D7E8E0] bg-[#F3F9F6] px-4 py-1.5 text-xs font-bold text-[#14241E] transition hover:border-[#247A57] hover:bg-[#E8F5EF]"
              >
                {showAllSteps ? "Single Step View" : "Show All"}
              </button>
            </div>

            {/* Graph-Paper Diagram Canvas per Step */}
            <div className="space-y-3">
              {(showAllSteps
                ? steps.map((item, idx) => ({ item, idx }))
                : currentStep
                  ? [{ item: currentStep, idx: clampedStepIndex }]
                  : []
              ).map(({ item, idx }) => (
                <SubjectWhiteboardVisualizer
                  key={`${activeTopic.id}-${item.stepNumber}`}
                  activeTopic={activeTopic}
                  whiteboardData={whiteboardData}
                  step={item}
                  stepIndex={idx}
                  isAiGeneratedBoard={isAiGeneratedBoard}
                  selectedTileIndex={selectedTileIndex}
                  onSelectTileIndex={setSelectedTileIndex}
                />
              ))}
            </div>

            {/* Key Takeaway shown when viewing all steps or auto-revealed */}
            {(showAllSteps || autoRevealed) && whiteboardData.finalTakeaway && (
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
        ) : (
          <div className="sf-graph-grid mt-4 rounded-2xl border border-dashed border-[#D7E8E0] p-6 text-center">
            <p className="text-sm font-extrabold text-[#14241E]">
              Interactive Whiteboard Ready
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#4B6158]">
              Click below or tap Explain Me to walk step-by-step visually.
            </p>
            <button
              type="button"
              onClick={onOpenWhiteboard}
              className="mt-3 inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-[#133A2C] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#1E5641]"
            >
              Open Interactive Whiteboard
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
