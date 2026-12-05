"use client";

import { useEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { SummaryCard } from "@/components/SummaryCard";
import { getMaxHints, MAX_TURNS } from "@/lib/stateMachine";
import type { ConceptCardData, RunState } from "@/lib/types";

interface TutorChatPaneProps {
  conceptCard: ConceptCardData;
  state: RunState;
  draftMessage: string;
  onDraftChange: (value: string) => void;
  onSubmitMessage: () => void;
  onShowSolution: () => void;
  onReset: () => void;
  isLoading: boolean;
  errorMessage: string | null;
  onDismissError: () => void;
}

const BINARY_SEARCH_CHIPS = [
  "low = ",
  "high = ",
  "mid = ",
  "array[mid] = ",
  "Iteration 1: ",
] as const;

const UNIVERSAL_CHIPS = [
  "Step 1: ",
  "Because ",
  "Therefore, ",
  "Key difference: ",
] as const;

function LightbulbIcon({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
    >
      <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
      <path d="M9 18h6" />
      <path d="M10 22h4" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3 w-3"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3 w-3"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function getActionBadgeStyle(badge?: string): string {
  if (!badge) {
    return "bg-slate-100 text-slate-700";
  }
  if (badge === "Complete") {
    return "bg-emerald-100 text-emerald-800";
  }
  if (badge.startsWith("Hint")) {
    return "bg-amber-100 text-amber-800";
  }
  if (badge === "Clarifying Question") {
    return "bg-sky-100 text-sky-800";
  }
  if (badge === "Redirect") {
    return "bg-rose-100 text-rose-800";
  }
  if (badge === "Worked Solution") {
    return "bg-indigo-100 text-indigo-800";
  }
  return "bg-slate-100 text-slate-700";
}

export function TutorChatPane({
  conceptCard,
  state,
  draftMessage,
  onDraftChange,
  onSubmitMessage,
  onShowSolution,
  onReset,
  isLoading,
  errorMessage,
  onDismissError,
}: TutorChatPaneProps) {
  const maxHints = getMaxHints(state.clarificationUsed);
  const inputDisabled = state.isCompleted || isLoading;
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const helperChips =
    conceptCard.id === "binary-search" ? BINARY_SEARCH_CHIPS : UNIVERSAL_CHIPS;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [state.messages.length, isLoading, state.isCompleted]);

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inputDisabled) {
      return;
    }
    onSubmitMessage();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!inputDisabled) {
        onSubmitMessage();
      }
    }
  }

  function handleInsertChip(snippet: string) {
    if (inputDisabled) {
      return;
    }
    const el = textareaRef.current;
    if (!el) {
      onDraftChange(`${draftMessage}${snippet}`);
      return;
    }

    const start = el.selectionStart ?? draftMessage.length;
    const end = el.selectionEnd ?? draftMessage.length;
    const prefix = draftMessage.slice(0, start);
    const suffix = draftMessage.slice(end);
    const needsLeadingSpace =
      prefix.length > 0 && !/[\s(]$/.test(prefix) && !snippet.startsWith(" ");
    const inserted = `${needsLeadingSpace ? " " : ""}${snippet}`;
    const nextValue = `${prefix}${inserted}${suffix}`;
    const nextCursor = prefix.length + inserted.length;

    onDraftChange(nextValue);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(nextCursor, nextCursor);
    });
  }

  return (
    <section
      aria-label="Socratic Tutor Workspace"
      className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Tactile Turn & Hint Progress Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* 3-Step Turn Progress Stepper */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              Turn {state.turnCount}/{MAX_TURNS}
            </span>
            <ol
              aria-label="Turn progress"
              className="flex items-center gap-1.5"
            >
              {[1, 2, 3].map((step) => {
                const isDone = step <= state.turnCount;
                const isActive =
                  !state.isCompleted && step === state.turnCount + 1;
                const isLockedFuture =
                  (state.isCompleted && step > state.turnCount) ||
                  (!state.isCompleted && step > state.turnCount + 1);

                return (
                  <li
                    key={step}
                    title={
                      isDone
                        ? `Turn ${step} completed`
                        : isActive
                          ? `Turn ${step} active`
                          : state.isCompleted
                            ? `Turn ${step} not needed`
                            : `Turn ${step} upcoming`
                    }
                    className={`flex h-7 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold transition-all duration-300 ${
                      isDone
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : isActive
                          ? "border-indigo-400 bg-indigo-50 text-indigo-800 ring-2 ring-indigo-200"
                          : "border-slate-200 bg-slate-50 text-slate-400"
                    }`}
                  >
                    {isDone ? (
                      <CheckIcon />
                    ) : isActive ? (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 animate-pulse rounded-full bg-indigo-600"
                      />
                    ) : (
                      isLockedFuture && <LockIcon />
                    )}
                    <span>T{step}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Interactive Hint Tokens */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              Hints {state.hintCount}/{maxHints}
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2].map((hintNum) => {
                const isLockedByClarification = hintNum > maxHints;
                const isUsed = hintNum <= state.hintCount;

                return (
                  <span
                    key={hintNum}
                    title={
                      isLockedByClarification
                        ? "Locked because Turn-1 neutral clarification capped hints at 1"
                        : isUsed
                          ? `Hint ${hintNum} used`
                          : `Hint ${hintNum} available`
                    }
                    className={`inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold transition-all duration-300 ${
                      isLockedByClarification
                        ? "border-slate-200 bg-slate-100 text-slate-400 line-through"
                        : isUsed
                          ? "scale-105 border-amber-300 bg-amber-100 text-amber-900 shadow-2xs"
                          : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {isLockedByClarification ? (
                      <LockIcon />
                    ) : (
                      <LightbulbIcon active={isUsed} />
                    )}
                    <span>H{hintNum}</span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onShowSolution}
          disabled={inputDisabled}
          className="inline-flex cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Show Solution
        </button>
      </div>

      {/* Chat & Feedback Area */}
      <div className="flex-1 space-y-4 p-6">
        {state.messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm leading-relaxed text-slate-600">
            <p className="font-semibold text-slate-900">
              Ready to practice {conceptCard.title}?
            </p>
            <p className="mt-1">
              {conceptCard.starterPrompt ??
                `Explain your reasoning for: ${conceptCard.practiceQuestion}`}
            </p>
          </div>
        ) : (
          <div className="space-y-4" role="log" aria-live="polite">
            {state.messages.map((message) => {
              const isLearner = message.role === "learner";
              return (
                <div
                  key={message.id}
                  className={`animate-message-in flex ${
                    isLearner ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isLearner
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-800 shadow-2xs"
                    }`}
                  >
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[11px] font-semibold tracking-wide uppercase ${
                          isLearner ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {isLearner ? "You" : "AI Tutor"}
                      </span>
                      {!isLearner && message.actionBadge && (
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${getActionBadgeStyle(message.actionBadge)}`}
                        >
                          {message.actionBadge}
                        </span>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Typing / Thinking Indicator */}
        {isLoading && (
          <div
            role="status"
            className="animate-message-in flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-sm font-medium text-indigo-800"
          >
            <span className="flex items-center gap-1" aria-hidden="true">
              <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-600 [animation-delay:0ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-600 [animation-delay:150ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-600 [animation-delay:300ms]" />
            </span>
            Tutor is reviewing your reasoning...
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          >
            <p>{errorMessage}</p>
            <button
              type="button"
              onClick={onDismissError}
              className="shrink-0 cursor-pointer text-xs font-semibold text-rose-700 underline hover:text-rose-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* End-of-Run Summary */}
        {state.isCompleted && state.summary && (
          <SummaryCard
            summary={state.summary}
            conceptCard={conceptCard}
            turnCount={state.turnCount}
            hintCount={state.hintCount}
            onReset={onReset}
          />
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Quick-Insert Chips & Input Form */}
      <form
        onSubmit={handleFormSubmit}
        className="border-t border-slate-200 bg-slate-50/70 p-4 sm:px-6"
      >
        <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium text-slate-500">
            Quick insert:
          </span>
          {helperChips.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={inputDisabled}
              onClick={() => handleInsertChip(chip)}
              className="cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {chip.trimEnd()}
            </button>
          ))}
        </div>

        <label htmlFor="learner-explanation-input" className="sr-only">
          Your explanation
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <textarea
            ref={textareaRef}
            id="learner-explanation-input"
            rows={3}
            value={draftMessage}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={inputDisabled}
            placeholder={
              state.isCompleted
                ? "This run is complete. Click 'Start New Run' above to try again or switch topics."
                : `Explain your answer for "${conceptCard.title}"... (Press Enter to submit, Shift+Enter for a new line)`
            }
            className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
          />
          <button
            type="submit"
            disabled={inputDisabled}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isLoading ? "Sending..." : "Submit"}
          </button>
        </div>
      </form>
    </section>
  );
}
