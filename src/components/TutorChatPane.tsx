"use client";

import type { FormEvent, KeyboardEvent } from "react";
import { SummaryCard } from "@/components/SummaryCard";
import { getMaxHints, MAX_TURNS } from "@/lib/stateMachine";
import type { RunState } from "@/lib/types";

interface TutorChatPaneProps {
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

  return (
    <section
      aria-label="Socratic Tutor Workspace"
      className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Top Status Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800">
            Turn: {state.turnCount} / {MAX_TURNS}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800">
            Hints Used: {state.hintCount} / {maxHints}
          </span>
          {state.clarificationUsed && (
            <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800 ring-1 ring-sky-200">
              Clarification Used
            </span>
          )}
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
              Ready to trace Binary Search?
            </p>
            <p className="mt-1">
              Explain how Binary Search finds target{" "}
              <strong className="font-mono text-slate-900">31</strong> in{" "}
              <code className="font-mono text-slate-800">
                [3, 8, 12, 17, 23, 31, 38, 42, 56]
              </code>
              . Include initial bounds, each{" "}
              <code className="font-mono text-slate-800">mid</code> calculation,
              boundary updates, final index, and how many middle elements are
              inspected.
            </p>
          </div>
        ) : (
          <div className="space-y-4" role="log" aria-live="polite">
            {state.messages.map((message) => {
              const isLearner = message.role === "learner";
              return (
                <div
                  key={message.id}
                  className={`flex ${isLearner ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isLearner
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-800"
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

        {isLoading && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-sm font-medium text-indigo-800"
          >
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 animate-pulse rounded-full bg-indigo-600"
            />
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
          <SummaryCard summary={state.summary} onReset={onReset} />
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleFormSubmit}
        className="border-t border-slate-200 bg-slate-50/70 p-4 sm:px-6"
      >
        <label htmlFor="learner-explanation-input" className="sr-only">
          Your Binary Search explanation
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <textarea
            id="learner-explanation-input"
            rows={3}
            value={draftMessage}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={inputDisabled}
            placeholder={
              state.isCompleted
                ? "This run is complete. Click 'Start New Run' above to try again."
                : "Explain how Binary Search finds 31 in the array above... (Press Enter to submit, Shift+Enter for a new line)"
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
