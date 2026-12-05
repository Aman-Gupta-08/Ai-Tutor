"use client";

import { useEffect, useMemo, useState } from "react";
import { BinarySearchArrayVisualizer } from "@/components/BinarySearchArrayVisualizer";
import { CheckpointTrackerList } from "@/components/CheckpointTrackerList";
import { SharedWhiteboard } from "@/components/SharedWhiteboard";
import { VisualStepCanvas } from "@/components/VisualStepCanvas";
import { matchesCheckpoint } from "@/lib/checkpoints";
import type { ChatMessage, ConceptCardData, WhiteboardAction } from "@/lib/types";

export interface VisualStagePaneProps {
  activeTopic: ConceptCardData;
  isCompleted: boolean;
  draftMessage: string;
  messages: readonly ChatMessage[];
  boardActions?: readonly WhiteboardAction[];
  boardActionRevision?: number;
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

export function VisualStagePane({
  activeTopic,
  isCompleted,
  draftMessage,
  messages,
  boardActions = [],
  boardActionRevision = 0,
}: VisualStagePaneProps) {
  const [selectedArrayIndex, setSelectedArrayIndex] = useState<number | null>(
    null
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMobileExpanded, setIsMobileExpanded] = useState(true);
  const [stageMode, setStageMode] = useState<"steps" | "whiteboard">("steps");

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

  const currentStep = visualSteps[stepIndex] ?? null;

  function handleTileSelect(index: number) {
    setSelectedArrayIndex((prev) => (prev === index ? null : index));
  }

  function handleJumpToChat() {
    document
      .getElementById("tutor-chat-pane")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <aside
      id="visual-stage-pane"
      aria-label="AlgoVision Stage and Study Context Card"
      className="min-w-0 space-y-4 rounded-2xl border border-[#EAD5C8] bg-white p-4 shadow-sm md:space-y-5 md:p-6 lg:p-8"
    >
      <div className="space-y-2 lg:hidden">
        <div
          role="tablist"
          aria-label="Workspace panes"
          className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#EAD5C8] bg-[#FDF2EC] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={true}
            onClick={() => setIsMobileExpanded(true)}
            className="min-h-12 cursor-pointer rounded-lg bg-[#2C1B14] px-3 py-2 text-xs font-bold text-white shadow-2xs"
          >
            🎨 Visual Stage
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={false}
            onClick={handleJumpToChat}
            className="min-h-12 cursor-pointer rounded-lg px-3 py-2 text-xs font-bold text-[#6E5347] transition hover:bg-white/70 hover:text-[#2C1B14]"
          >
            💬 Tutor Chat
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsMobileExpanded((prev) => !prev)}
          aria-expanded={isMobileExpanded}
          className="flex min-h-12 w-full cursor-pointer items-center justify-between rounded-xl border border-[#EAD5C8] bg-[#FFF5F0] px-3.5 py-2 text-xs font-bold text-[#5B4236]"
        >
          <span>
            {isMobileExpanded
              ? "Hide Study Context & Visuals"
              : `Show Visual Stage: ${activeTopic.title}`}
          </span>
          <span>{isMobileExpanded ? "▲" : "▼"}</span>
        </button>
      </div>

      <div className={isMobileExpanded ? "space-y-5" : "hidden lg:block lg:space-y-5"}>
        <div className="border-b border-[#F3E2D8] pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full bg-[#F9E6DC] px-2.5 py-0.5 text-xs font-bold text-[#C85B32] ring-1 ring-[#E2C6B5]">
              {activeTopic.subject ?? "Custom Notes"}
            </span>
            {activeTopic.target !== undefined && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                  Target: {activeTopic.target}
                </span>
                {activeTopic.timeComplexity && (
                  <span className="inline-flex items-center rounded-md bg-[#FDF2EC] px-2 py-0.5 text-xs font-medium text-[#5B4236] ring-1 ring-[#EAD5C8]">
                    {activeTopic.timeComplexity}
                  </span>
                )}
                {activeTopic.spaceComplexity && (
                  <span className="inline-flex items-center rounded-md bg-[#FDF2EC] px-2 py-0.5 text-xs font-medium text-[#5B4236] ring-1 ring-[#EAD5C8]">
                    Space: {activeTopic.spaceComplexity}
                  </span>
                )}
              </div>
            )}
          </div>

          <h2 className="mt-2.5 text-xl font-extrabold tracking-tight text-[#2C1B14]">
            {activeTopic.title}
          </h2>
          <p className="mt-1 text-sm text-[#6E5347]">{activeTopic.subtitle}</p>
        </div>

        <section aria-labelledby="active-problem-heading">
          <h3
            id="active-problem-heading"
            className="mb-2 text-xs font-bold tracking-wider text-[#6E5347] uppercase"
          >
            Active Practice Problem
          </h3>
          <div className="rounded-xl border border-[#EAD5C8] bg-[#FDF2EC] p-3.5 text-sm leading-relaxed text-[#2C1B14]">
            {activeTopic.practiceQuestion}
          </div>
          {activeTopic.formula && (
            <p className="mt-2 rounded-lg bg-[#FFF5F0] px-3 py-1.5 font-mono text-xs text-[#5B4236] ring-1 ring-[#EAD5C8]">
              Formula: {activeTopic.formula}
            </p>
          )}
        </section>

        <section aria-labelledby="algovision-stage-heading">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <h3
              id="algovision-stage-heading"
              className="text-xs font-bold tracking-wider text-[#6E5347] uppercase"
            >
              AlgoVision Visual Stage
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label="Visual stage mode"
                className="inline-flex rounded-xl border border-[#EAD5C8] bg-[#FDF2EC] p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={stageMode === "steps"}
                  onClick={() => setStageMode("steps")}
                  className={`min-h-9 cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    stageMode === "steps"
                      ? "bg-[#2C1B14] text-white shadow-2xs"
                      : "text-[#6E5347] hover:text-[#2C1B14]"
                  }`}
                >
                  📊 Step Stage
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={stageMode === "whiteboard"}
                  onClick={() => setStageMode("whiteboard")}
                  className={`min-h-9 cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    stageMode === "whiteboard"
                      ? "bg-[#2C1B14] text-white shadow-2xs"
                      : "text-[#6E5347] hover:text-[#2C1B14]"
                  }`}
                >
                  ✏️ Whiteboard
                </button>
              </div>
              {isCompleted ? (
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
                  Playback Unlocked
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F9E6DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#6E5347]">
                  <LockBadgeIcon />
                  Spoiler Guard Active
                </span>
              )}
            </div>
          </div>

          {stageMode === "whiteboard" ? (
            <SharedWhiteboard
              activeTopic={activeTopic}
              tutorActions={boardActions}
              actionRevision={boardActionRevision}
            />
          ) : !isCompleted ? (
            <div className="space-y-2.5">
              {activeTopic.array && activeTopic.array.length > 0 ? (
                <>
                  <div className="overflow-x-auto touch-pan-x pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <div className="min-w-[520px] sm:min-w-0">
                      <BinarySearchArrayVisualizer
                        array={activeTopic.array}
                        selectedIndex={selectedArrayIndex}
                        onSelectIndex={handleTileSelect}
                        activeStep={null}
                      />
                    </div>
                  </div>
                  <p className="text-[11px] font-medium text-[#6E5347] lg:hidden">
                    ↔ Swipe horizontally to view full array
                  </p>
                </>
              ) : (
                <div className="rounded-xl border border-[#EAD5C8] bg-[#FDF2EC] p-4 text-xs leading-relaxed text-[#5B4236]">
                  <p className="font-semibold text-[#2C1B14]">
                    Initial Problem State Ready
                  </p>
                  <p className="mt-1">
                    Reason through the problem in the Socratic Tutor using the
                    notes and checkpoints below.
                  </p>
                </div>
              )}

              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-xs font-medium text-amber-900">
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

              <div className="rounded-xl border border-[#EAD5C8] bg-[#FDF2EC] p-3">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                  <div className="grid grid-cols-2 gap-1.5 sm:flex sm:items-center">
                    <button
                      type="button"
                      disabled={stepIndex <= 0}
                      onClick={() => {
                        setIsPlaying(false);
                        setStepIndex((prev) => Math.max(0, prev - 1));
                      }}
                      className="min-h-12 cursor-pointer rounded-lg border border-[#EAD5C8] bg-white px-3 py-2 text-xs font-semibold text-[#2C1B14] hover:bg-[#F9E6DC] disabled:cursor-not-allowed disabled:opacity-40"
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
                      className="min-h-12 cursor-pointer rounded-lg bg-[#D96B43] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#C85B32] disabled:cursor-not-allowed disabled:opacity-40"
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
                      className="min-h-12 cursor-pointer rounded-lg border border-[#EAD5C8] bg-white px-3 py-2 text-xs font-semibold text-[#2C1B14] hover:bg-[#F9E6DC] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setStepIndex(0);
                      }}
                      className="min-h-12 cursor-pointer rounded-lg border border-[#EAD5C8] bg-white px-3 py-2 text-xs font-medium text-[#5B4236] hover:bg-[#F9E6DC]"
                    >
                      Reset
                    </button>
                  </div>

                  <span className="font-mono text-xs font-semibold text-[#2C1B14]">
                    Step {stepIndex + 1} / {totalSteps}
                  </span>
                </div>

                {totalSteps > 1 && (
                  <div className="mt-2.5 flex min-h-12 items-center gap-3">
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
                      className="h-2 w-full cursor-pointer accent-[#D96B43]"
                    />
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </section>

        <section aria-labelledby="learning-notes-heading">
          <h3
            id="learning-notes-heading"
            className="mb-2 text-xs font-bold tracking-wider text-[#6E5347] uppercase"
          >
            Study Notes
          </h3>
          <ul className="space-y-1.5 text-sm leading-relaxed text-[#5B4236]">
            {activeTopic.learningNotes.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D96B43]"
                />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </section>

        <CheckpointTrackerList
          checkpoints={activeTopic.checkpoints}
          checkpointMatches={checkpointMatches}
        />
      </div>
    </aside>
  );
}
