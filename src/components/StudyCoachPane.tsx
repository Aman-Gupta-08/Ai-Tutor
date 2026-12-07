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

function formatActionBadge(badge?: string): string | undefined {
  if (!badge) {
    return undefined;
  }
  if (badge === "Explain Me") {
    return "Whiteboard Updated";
  }
  if (badge === "Redirect") {
    return "Stay focused on your topic!";
  }
  if (badge === "Auto-Revealed Solution" || badge === "Worked Solution") {
    return "Hint 3/3 → Full Answer Revealed";
  }
  if (badge === "Hint 1 of 3") {
    return "Hint 1/3";
  }
  if (badge === "Hint 2 of 3") {
    return "Hint 2/3";
  }
  if (badge === "Complete") {
    return "Demonstrated Understanding";
  }
  return badge;
}

function getBadgeStyle(formattedBadge?: string): string {
  if (!formattedBadge) {
    return "bg-[#FFF8F4] text-[#5B4236]";
  }
  if (formattedBadge === "Demonstrated Understanding") {
    return "bg-emerald-100 text-emerald-900";
  }
  if (formattedBadge === "Whiteboard Updated") {
    return "bg-blue-100 text-blue-900";
  }
  if (formattedBadge.startsWith("Hint 1") || formattedBadge.startsWith("Hint 2")) {
    return "bg-amber-100 text-amber-900";
  }
  if (formattedBadge.includes("Full Answer Revealed")) {
    return "bg-[#F9E6DC] text-[#C85B32]";
  }
  if (formattedBadge.includes("Stay focused")) {
    return "bg-amber-200 text-amber-950";
  }
  return "bg-[#FFF8F4] text-[#5B4236]";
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

  return (
    <section
      aria-label="Study Coach and 3-Hint Answer Workspace"
      className="flex min-w-0 flex-col rounded-3xl border border-[#EAD5C8] bg-white shadow-sm"
    >
      {/* Top 4-Action Toolbar */}
      <div className="space-y-3 border-b border-[#F3E2D8] p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-[#2B1E16]">
              Study Coach
            </h2>
            <p className="text-xs text-[#6E5347]">
              Ask for visuals, try a fresh quiz, or check your answer.
            </p>
          </div>
          {runState.isCompleted ? (
            <button
              type="button"
              onClick={onResetRun}
              className="min-h-11 cursor-pointer rounded-xl bg-[#D96B43] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#C85B32]"
            >
              ↻ Try Again
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={onExplainFullAnswer}
              className="min-h-11 cursor-pointer rounded-xl border border-[#EAD5C8] bg-[#FFF8F4] px-3.5 py-2 text-xs font-bold text-[#C85B32] transition hover:border-[#D96B43] hover:bg-[#FDF2EC] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Explain Full Answer
            </button>
          )}
        </div>

        {/* 4 Simple Action Buttons */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            disabled={busy}
            onClick={onExplainMe}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#EAD5C8] bg-[#FFF8F4] px-3.5 py-2.5 text-xs font-extrabold text-[#2B1E16] transition hover:border-[#D96B43] hover:bg-[#FDF2EC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>✏️ Explain Me</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onQuizMe}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#EAD5C8] bg-[#FFF8F4] px-3.5 py-2.5 text-xs font-extrabold text-[#2B1E16] transition hover:border-[#D96B43] hover:bg-[#FDF2EC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>❓ Quiz Me</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onSimilarQuestion}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#EAD5C8] bg-[#FFF8F4] px-3.5 py-2.5 text-xs font-extrabold text-[#2B1E16] transition hover:border-[#D96B43] hover:bg-[#FDF2EC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>🔁 Similar Question</span>
          </button>

          <button
            type="button"
            disabled={inputDisabled}
            onClick={onNeedHint}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-extrabold text-amber-950 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>💡 Need a Hint ({hintsUsed}/{MAX_HINTS})</span>
          </button>
        </div>

        {/* 3-Hint Indicator Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FFF8F4] px-3.5 py-2">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((num) => {
              const used = num <= hintsUsed;
              return (
                <span
                  key={num}
                  className={`inline-flex h-6 items-center rounded-full border px-2.5 text-[11px] font-bold transition ${
                    used
                      ? "border-amber-300 bg-amber-100 text-amber-900"
                      : "border-[#EAD5C8] bg-white text-[#6E5347]"
                  }`}
                >
                  Hint {num}
                </span>
              );
            })}
          </div>
          <span className="text-[11px] font-semibold text-[#6E5347]">
            3 hints → Auto Answer
          </span>
        </div>
      </div>

      {/* Conversation & Feedback Stream */}
      <div className="flex-1 space-y-3 p-4 md:p-5">
        {offTopicWarning && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950"
          >
            <div>
              <p className="font-extrabold">Stay focused on your topic!</p>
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
        )}

        {runState.messages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#EAD5C8] bg-[#FFF8F4] p-4 text-sm leading-relaxed text-[#5B4236]">
            <p className="font-bold text-[#2B1E16]">
              Ready when you are · {activeTopic.title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#6E5347] sm:text-sm">
              Type your answer or code below to check it, or tap{" "}
              <strong className="text-[#D96B43]">✏️ Explain Me</strong> to see
              step-by-step visuals on the Whiteboard first.
            </p>
          </div>
        ) : (
          <div className="space-y-3" role="log" aria-live="polite">
            {runState.messages.map((message) => {
              const isLearner = message.role === "learner";
              const formattedBadge = !isLearner
                ? formatActionBadge(message.actionBadge)
                : undefined;
              const isRedirect = !isLearner && message.actionBadge === "Redirect";

              return (
                <div
                  key={message.id}
                  className={`animate-message-in flex ${
                    isLearner ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`min-w-0 max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isLearner
                        ? "bg-[#2B1E16] text-[#FFF8F4]"
                        : isRedirect
                          ? "border-2 border-amber-300 bg-amber-50 text-amber-950"
                          : "border border-[#EAD5C8] bg-[#FFF8F4] text-[#2B1E16]"
                    }`}
                  >
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[11px] font-bold tracking-wide uppercase ${
                          isLearner ? "text-[#EAD5C8]" : "text-[#6E5347]"
                        }`}
                      >
                        {isLearner ? "You" : "Study Coach"}
                      </span>
                      {formattedBadge && (
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getBadgeStyle(formattedBadge)}`}
                        >
                          {formattedBadge}
                        </span>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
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
            className="animate-message-in flex items-center gap-2.5 rounded-2xl border border-[#EAD5C8] bg-[#FFF8F4] px-4 py-3 text-xs font-bold text-[#D96B43]"
          >
            <span className="flex items-center gap-1" aria-hidden="true">
              <span className="h-2 w-2 animate-bounce rounded-full bg-[#D96B43] [animation-delay:0ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-[#D96B43] [animation-delay:150ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-[#D96B43] [animation-delay:300ms]" />
            </span>
            {isLoadingTool
              ? "Preparing topic & question..."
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
                ? "border-emerald-200 bg-emerald-50/70"
                : "border-[#EAD5C8] bg-[#FFF8F4]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#2B1E16]">
                {runState.summary.label}
              </span>
              {runState.autoRevealed && (
                <span className="rounded-full bg-[#F9E6DC] px-2.5 py-0.5 text-[11px] font-bold text-[#C85B32]">
                  Hint 3/3 → Full Answer Revealed
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5B4236] sm:text-sm">
              {runState.summary.explanation}
            </p>
            <p className="mt-2 text-xs font-semibold text-[#2B1E16]">
              Next: {runState.summary.nextStep}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onSimilarQuestion}
                disabled={busy}
                className="min-h-11 cursor-pointer rounded-xl border border-[#EAD5C8] bg-white px-3.5 py-2 text-xs font-bold text-[#2B1E16] hover:border-[#D96B43]"
              >
                🔁 Try Similar Question
              </button>
              <button
                type="button"
                onClick={onResetRun}
                className="min-h-11 cursor-pointer rounded-xl bg-[#D96B43] px-4 py-2 text-xs font-bold text-white hover:bg-[#C85B32]"
              >
                Start Fresh Attempt
              </button>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Multi-line Code & Answer Composer */}
      <form
        onSubmit={handleFormSubmit}
        className="sticky bottom-0 z-10 rounded-b-3xl border-t border-[#EAD5C8] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        <label htmlFor="study-answer-input" className="sr-only">
          Your answer or code snippet
        </label>
        <textarea
          ref={textareaRef}
          id="study-answer-input"
          rows={4}
          value={draftMessage}
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={inputDisabled}
          placeholder={
            runState.isCompleted
              ? "Run complete! Try Similar Question or Start Fresh Attempt."
              : "Type your answer, steps, or code snippet here... (Enter to submit, Shift+Enter for new line)"
          }
          className="w-full resize-y rounded-2xl border border-[#EAD5C8] bg-[#FFF8F4] px-3.5 py-2.5 font-mono text-base text-[#2B1E16] placeholder:font-sans placeholder:text-[#9A7F72] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        />
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-[#6E5347]">
            Shift+Enter for multi-line code · Enter to check answer
          </span>
          <button
            type="submit"
            disabled={inputDisabled}
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-[#D96B43] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#C85B32] disabled:cursor-not-allowed disabled:bg-[#D9B8A6] sm:w-auto"
          >
            {isLoading ? "Checking..." : "Check Answer →"}
          </button>
        </div>
      </form>
    </section>
  );
}
