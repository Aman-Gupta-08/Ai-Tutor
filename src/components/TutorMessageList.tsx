"use client";

import type { ChatMessage } from "@/lib/types";

export interface TutorMessageListProps {
  messages: readonly ChatMessage[];
  tutorMode: string;
  modeLead?: string;
  starterPrompt?: string;
  practiceQuestion: string;
}

function displayActionBadge(badge?: string): string | undefined {
  if (!badge) {
    return undefined;
  }
  return badge === "Redirect" ? "Study Focus Redirect" : badge;
}

function getActionBadgeStyle(badge?: string): string {
  if (!badge) {
    return "bg-[#F9E6DC] text-[#5B4236]";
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
  if (badge === "Redirect" || badge === "Study Focus Redirect") {
    return "bg-amber-200 text-amber-950";
  }
  if (badge === "Worked Solution") {
    return "bg-[#F9E6DC] text-[#C85B32]";
  }
  return "bg-[#F9E6DC] text-[#5B4236]";
}

export function TutorMessageList({
  messages,
  tutorMode,
  modeLead,
  starterPrompt,
  practiceQuestion,
}: TutorMessageListProps) {
  if (messages.length === 0) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-dashed border-[#D9B8A6] bg-[#FDF2EC] p-4 text-sm leading-relaxed text-[#5B4236]">
        <img
          src="/images/mascot-hero.jpg"
          alt="Brainy Tutor mascot"
          className="h-10 w-10 shrink-0 rounded-full border border-[#EAD5C8] object-cover"
        />
        <div>
          <p className="font-bold text-[#2C1B14]">
            Brainy Tutor Coach · {tutorMode}
          </p>
          {modeLead && (
            <p className="mt-1 text-xs font-semibold text-[#C85B32]">
              {modeLead}
            </p>
          )}
          <p className="mt-1">
            {starterPrompt ?? `Explain your reasoning for: ${practiceQuestion}`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4" role="log" aria-live="polite">
      {messages.map((message) => {
        const isLearner = message.role === "learner";
        const isStudyFocusRedirect =
          !isLearner && message.actionBadge === "Redirect";
        const badgeText = displayActionBadge(message.actionBadge);

        return (
          <div
            key={message.id}
            className={`animate-message-in flex ${
              isLearner ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`min-w-0 max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                isLearner
                  ? "bg-[#2C1B14] text-[#FDF2EC]"
                  : isStudyFocusRedirect
                    ? "border-2 border-amber-300 bg-amber-50 text-amber-950 shadow-2xs"
                    : "border border-[#EAD5C8] bg-[#FFF5F0] text-[#2C1B14] shadow-2xs"
              }`}
            >
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span
                  className={`text-[11px] font-semibold tracking-wide uppercase ${
                    isLearner
                      ? "text-[#E2C6B5]"
                      : isStudyFocusRedirect
                        ? "text-amber-800"
                        : "text-[#6E5347]"
                  }`}
                >
                  {isLearner ? "You" : "Brainy Tutor"}
                </span>
                {!isLearner && badgeText && (
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${getActionBadgeStyle(badgeText)}`}
                  >
                    {badgeText}
                  </span>
                )}
              </div>
              <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                {message.content}
              </p>
              {isStudyFocusRedirect && (
                <p className="mt-1.5 text-[11px] font-medium text-amber-800">
                  Study-Only Focus Rule: This turn did not use a hint.
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
