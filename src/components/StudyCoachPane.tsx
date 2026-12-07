"use client";

import { useEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { MAX_HINTS } from "@/lib/stateMachine";
import type { ConceptCardData, RunState } from "@/lib/types";

export interface StudyCoachPaneProps {
  activeTopic: ConceptCardData;
  runState: RunState;
  draftMessage: string;
  onDraftChange: (value: string) => void;
  onExplainMe: () => void;
  onQuizMe: () => void;
  onSimilarQuestion: () => void;
  onNeedHint: () => void;
  onSubmitAnswer: () => void;
  onExplainFullAnswer: () => void;
  onResetRun: () => void;
  isLoading: boolean;
  isLoadingTool: boolean;
  offTopicWarning: string | null;
  onDismissWarning: () => void;
  errorMessage: string | null;
  onDismissError: () => void;
}

function getQuickInsertChips(activeTopic: ConceptCardData): readonly string[] {
  const subject = activeTopic.subject ?? "Custom Notes";

  if (subject === "DSA & Coding") {
    if (activeTopic.array && activeTopic.array.length > 0) {
      return ["low =", "mid =", "high =", "O(log n)"];
    }
    if (activeTopic.id.includes("stack") || activeTopic.title.toLowerCase().includes("stack")) {
      return ["stack.push()", "stack.pop()", "LIFO", "O(n)"];
    }
    return ["time O(", "space O(", "base case:", "edge case:"];
  }

  switch (subject) {
    case "Mathematics":
      return ["D = b^2 - 4ac", "x =", "factors:", "roots:"];
    case "Physics":
      return ["F_net =", "a = F_net / m", "v = v0 + a*t", "m/s^2"];
    case "Chemistry":
      return ["Ratio 2:1", "Limiting:", "mol H2O =", "Excess:"];
    case "Biology":
      return ["Glycolysis:", "Krebs Cycle:", "ETC + O2", "ATP yield:"];
    case "History":
      return ["Agriculture:", "Coal & Iron", "Steam Engine", "Urbanization:"];
    case "Geography":
      return ["Windward:", "Dew Point", "Leeward:", "Rain Shadow"];
    default:
      return ["Step 1:", "Key rule:", "Example:", "Therefore:"];
  }
}

function formatActionLabel(badge?: string): string {
  if (!badge) {
    return "Study Coach";
  }
  if (badge === "Explain Me") {
    return "Whiteboard Updated";
  }
  if (badge === "Redirect") {
    return "Topic-Focus Guardrail";
  }
  if (badge === "Auto-Revealed Solution" || badge === "Worked Solution") {
    return "Hint 3/3 · Auto-Revealed Solution";
  }
  if (badge === "Hint 1 of 3") {
    return "Socratic Nudge · Hint 1";
  }
  if (badge === "Hint 2 of 3") {
    return "Socratic Nudge · Hint 2";
  }
  if (badge === "Complete") {
    return "Demonstrated Understanding";
  }
  return badge;
}

function getLabelStyle(label: string): string {
  if (label === "Demonstrated Understanding") {
    return "text-[#133A2C]";
  }
  if (label === "Whiteboard Updated") {
    return "text-[#247A57]";
  }
  if (label.includes("Guardrail")) {
    return "text-amber-900";
  }
  if (label.includes("Auto-Revealed")) {
    return "text-[#133A2C]";
  }
  return "text-[#247A57]";
}

export function StudyCoachPane({
  activeTopic,
  runState,
  draftMessage,
  onDraftChange,
  onExplainMe,
  onQuizMe,
  onSimilarQuestion,
  onNeedHint,
  onSubmitAnswer,
  onExplainFullAnswer,
  onResetRun,
  isLoading,
  isLoadingTool,
  offTopicWarning,
  onDismissWarning,
  errorMessage,
  onDismissError,
}: StudyCoachPaneProps) {
  const hintsUsed = runState.hintsUsed ?? runState.hintCount;
  const busy = isLoading || isLoadingTool;
  const inputDisabled = runState.isCompleted || busy;
  const quickChips = getQuickInsertChips(activeTopic);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [runState.messages.length, isLoading, runState.isCompleted]);

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!inputDisabled) {
      onSubmitAnswer();
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!inputDisabled) {
        onSubmitAnswer();
      }
    }
  }

  function handleInsertChip(token: string) {
    if (inputDisabled) {
      return;
    }
    const separator =
      draftMessage.length === 0 || /[\s\n]$/.test(draftMessage) ? "" : " ";
    onDraftChange(`${draftMessage}${separator}${token} `);
    textareaRef.current?.focus();
  }

  return (
    <section
      aria-label="Socratic Study Coach and 3-Hint Solver"
      className="flex min-w-0 flex-col rounded-3xl border border-[#D7E8E0] bg-white shadow-[0_12px_36px_rgba(19,58,44,0.05)]"
    >
      {/* Coach Header + 4-Button Action Strip + Hint Pills */}
      <div className="space-y-3.5 border-b border-[#D7E8E0]/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#133A2C] text-white shadow-2xs">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 3L14.5 8.5L20 11L14.5 13.5L12 19L9.5 13.5L4 11L9.5 8.5L12 3Z"
                  stroke="#9CE2C3"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-[#14241E]">
                Socratic Study Coach
              </h2>
              <p className="text-xs font-medium text-[#4B6158]">
                3-Hint Mastery Solver
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {runState.isCompleted ? (
              <button
                type="button"
                onClick={onResetRun}
                className="min-h-8 cursor-pointer rounded-full bg-[#133A2C] px-3 py-1 text-[11px] font-bold text-white transition hover:bg-[#1E5641]"
              >
                ↻ Try Again
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5E3D4] bg-[#E8F5EF] px-3 py-1 text-[11px] font-bold text-[#247A57]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#247A57]" />
                Active
              </span>
            )}
          </div>
        </div>

        {/* 4 Clean Action Cards in Single Row */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            type="button"
            disabled={busy}
            onClick={onExplainMe}
            className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-[#D7E8E0] bg-[#F7FBF9] px-2.5 py-2.5 text-[11px] font-bold text-[#14241E] transition hover:border-[#247A57] hover:bg-[#E8F5EF] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-[#247A57]"
            >
              <path
                d="M12 20H21M16.5 3.5A2.12 2.12 0 0 1 19.5 6.5L7 19L3 20L4 16L16.5 3.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Explain Me</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onQuizMe}
            className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-[#D7E8E0] bg-[#F7FBF9] px-2.5 py-2.5 text-[11px] font-bold text-[#14241E] transition hover:border-[#247A57] hover:bg-[#E8F5EF] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-[#247A57]"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M9.5 9.5A2.5 2.5 0 0 1 14.5 9.5C14.5 11.2 12 11.6 12 13.5M12 16.5H12.01"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span>Quiz Me</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onSimilarQuestion}
            className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-[#D7E8E0] bg-[#F7FBF9] px-2.5 py-2.5 text-[11px] font-bold text-[#14241E] transition hover:border-[#247A57] hover:bg-[#E8F5EF] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-[#247A57]"
            >
              <path
                d="M17 2L21 6L17 10M3 11V9C3 7.34 4.34 6 6 6H21M7 22L3 18L7 14M21 13V15C21 16.66 19.66 18 18 18H3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Similar Question</span>
          </button>

          <button
            type="button"
            disabled={inputDisabled}
            onClick={onNeedHint}
            className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border px-2.5 py-2.5 text-[11px] font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              hintsUsed > 0
                ? "border-[#EFE0BE] bg-[#FDF6E9] text-[#14241E] hover:bg-[#FAF0DB]"
                : "border-[#D7E8E0] bg-[#F7FBF9] text-[#14241E] hover:border-[#247A57] hover:bg-[#E8F5EF]"
            }`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className={hintsUsed > 0 ? "text-amber-700" : "text-[#247A57]"}
            >
              <path
                d="M9 18H15M10 21H14M12 3C8.69 3 6 5.69 6 9C6 11.22 7.21 13.16 9 14.2V16H15V14.2C16.79 13.16 18 11.22 18 9C18 5.69 15.31 3 12 3Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>
              Hint ({hintsUsed}/{MAX_HINTS})
            </span>
          </button>
        </div>

        {/* 3-Hint Indicator Pills + Optional Full Answer Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {[1, 2, 3].map((num) => {
              const used = num <= hintsUsed;
              return (
                <span
                  key={num}
                  className={`inline-flex h-6 items-center rounded-full border px-2.5 text-[11px] font-bold transition ${
                    used
                      ? num === 3
                        ? "border-[#133A2C] bg-[#133A2C] text-white"
                        : "border-[#E9C97B] bg-[#FDF6E9] text-[#7A540E]"
                      : "border-[#D7E8E0] bg-white text-[#4B6158]"
                  }`}
                >
                  {num === 3
                    ? used
                      ? "⚡ Hint 3 → Auto Answer"
                      : "Hint 3 → Auto Answer"
                    : used
                      ? `⚡ Hint ${num} Used`
                      : `Hint ${num}`}
                </span>
              );
            })}
          </div>

          {!runState.isCompleted && (
            <button
              type="button"
              disabled={busy}
              onClick={onExplainFullAnswer}
              className="cursor-pointer text-[11px] font-bold text-[#247A57] transition hover:text-[#133A2C] disabled:opacity-50"
            >
              Full Answer -&gt;
            </button>
          )}
        </div>

        {/* Persistent Study Focus Mode Strip (escalates when off-topic warning fires) */}
        {offTopicWarning ? (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950"
          >
            <div>
              <p className="font-extrabold">Study-Only Focus Guardrail</p>
              <p className="mt-0.5 text-amber-900">{offTopicWarning}</p>
            </div>
            <button
              type="button"
              onClick={onDismissWarning}
              className="shrink-0 cursor-pointer font-bold text-amber-900 underline"
            >
              Dismiss
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-full border border-[#F0DCB0] bg-[#FDF6E9] px-3.5 py-1.5 text-xs font-semibold text-[#7A540E]">
            <span aria-hidden="true">🎯</span>
            <span>Study Focus Mode: Stay focused on your topic!</span>
          </div>
        )}
      </div>

      {/* Conversation & Coaching Message Stream */}
      <div className="flex-1 space-y-3 p-5">
        {runState.messages.length === 0 ? (
          <div className="rounded-2xl border border-[#D7E8E0] bg-[#F3F9F6] p-4 text-sm leading-relaxed text-[#14241E]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#247A57]">
                Socratic Coach · Ready
              </span>
              <span className="text-[11px] font-medium text-[#667C73]">
                Ready now
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#4B6158] sm:text-[13px]">
              Look at the Interactive Whiteboard on the left, then write your
              answer or steps below—or click{" "}
              <strong className="text-[#133A2C]">Hint (0/3)</strong> if you
              want a gentle first nudge on{" "}
              <strong className="text-[#133A2C]">{activeTopic.title}</strong>.
            </p>
          </div>
        ) : (
          <div className="space-y-3" role="log" aria-live="polite">
            {runState.messages.map((message) => {
              const isLearner = message.role === "learner";
              const headerLabel = isLearner
                ? "You"
                : formatActionLabel(message.actionBadge);
              const isRedirect =
                !isLearner && message.actionBadge === "Redirect";

              return (
                <div
                  key={message.id}
                  className={`animate-message-in flex ${
                    isLearner ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`min-w-0 max-w-[94%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isLearner
                        ? "rounded-br-sm bg-[#133A2C] text-white"
                        : isRedirect
                          ? "w-full rounded-bl-sm border-2 border-amber-300 bg-amber-50 text-amber-950"
                          : "w-full rounded-bl-sm border border-[#D7E8E0] bg-[#F3F9F6] text-[#14241E]"
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-extrabold ${
                          isLearner
                            ? "text-[#9CE2C3]"
                            : getLabelStyle(headerLabel)
                        }`}
                      >
                        {headerLabel}
                      </span>
                      {!isLearner && (
                        <span className="text-[11px] font-medium text-[#667C73]">
                          Coach
                        </span>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap break-words text-xs leading-relaxed [overflow-wrap:anywhere] sm:text-[13px]">
                      {message.content}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {busy && (
          <div
            role="status"
            className="animate-message-in flex items-center gap-2.5 rounded-2xl border border-[#D7E8E0] bg-[#E8F5EF] px-4 py-3 text-xs font-bold text-[#133A2C]"
          >
            <span className="flex items-center gap-1" aria-hidden="true">
              <span className="h-2 w-2 animate-bounce rounded-full bg-[#247A57] [animation-delay:0ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-[#247A57] [animation-delay:150ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-[#247A57] [animation-delay:300ms]" />
            </span>
            {isLoadingTool
              ? "Preparing question & Whiteboard..."
              : "Checking your reasoning..."}
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900"
          >
            <p>{errorMessage}</p>
            <button
              type="button"
              onClick={onDismissError}
              className="shrink-0 cursor-pointer font-bold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {runState.isCompleted && runState.summary && (
          <div
            className={`animate-celebrate rounded-2xl border p-4 ${
              runState.summary.label === "Demonstrated Understanding"
                ? "border-[#C5E3D4] bg-[#E8F5EF]"
                : "border-[#D7E8E0] bg-[#F3F9F6]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#14241E]">
                {runState.summary.label}
              </span>
              {runState.autoRevealed && (
                <span className="rounded-full bg-[#133A2C] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  Hint 3/3 → Full Answer Revealed
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4B6158] sm:text-[13px]">
              {runState.summary.explanation}
            </p>
            <p className="mt-2 text-xs font-bold text-[#133A2C]">
              Next: {runState.summary.nextStep}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onSimilarQuestion}
                disabled={busy}
                className="min-h-10 cursor-pointer rounded-full border border-[#D7E8E0] bg-white px-4 py-1.5 text-xs font-bold text-[#14241E] transition hover:border-[#247A57] hover:bg-[#EDF6F2]"
              >
                🔁 Try Similar Question
              </button>
              <button
                type="button"
                onClick={onResetRun}
                className="min-h-10 cursor-pointer rounded-full bg-[#133A2C] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#1E5641]"
              >
                Start Fresh Attempt
              </button>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Answer Box & Subject-Specific Quick-Insert Chips */}
      <form
        onSubmit={handleFormSubmit}
        className="sticky bottom-0 z-10 rounded-b-3xl border-t border-[#D7E8E0] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        <label htmlFor="study-answer-input" className="sr-only">
          Write your answer or code step by step
        </label>
        <textarea
          ref={textareaRef}
          id="study-answer-input"
          rows={3}
          value={draftMessage}
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={inputDisabled}
          placeholder={
            runState.isCompleted
              ? "Run complete! Try Similar Question or Start Fresh Attempt."
              : "Write your answer or code step by step ..."
          }
          className="w-full resize-y rounded-2xl border border-[#D7E8E0] bg-[#FFFFFF] px-3.5 py-2.5 font-mono text-sm text-[#14241E] placeholder:font-sans placeholder:text-[#667C73] focus:border-[#247A57] focus:outline-none focus:ring-2 focus:ring-[#247A57]/20 disabled:cursor-not-allowed disabled:opacity-60"
        />

        {/* Quick Insert Chips + Submit Answer Pill */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {quickChips.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={inputDisabled}
                onClick={() => handleInsertChip(chip)}
                className="cursor-pointer rounded-lg border border-[#D7E8E0] bg-[#F7FBF9] px-2.5 py-1 font-mono text-[11px] font-bold text-[#14241E] transition hover:border-[#247A57] hover:bg-[#E8F5EF] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {chip}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={inputDisabled}
            className="sf-btn-primary inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-full px-5 py-2 text-xs font-extrabold shadow-xs disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isLoading ? "Checking..." : "Submit Answer"}
          </button>
        </div>
      </form>
    </section>
  );
}
