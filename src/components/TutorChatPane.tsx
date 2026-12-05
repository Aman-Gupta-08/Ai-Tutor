"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { SummaryCard } from "@/components/SummaryCard";
import { TutorMessageList } from "@/components/TutorMessageList";
import { getMaxHints, MAX_TURNS } from "@/lib/stateMachine";
import type { ConceptCardData, RunState } from "@/lib/types";

export const TUTOR_MODES = [
  "Tutor Me",
  "Quiz Me",
  "Explain Back",
  "Code & Logic Coach",
] as const;

export type TutorActivityMode = (typeof TUTOR_MODES)[number];

const MODE_DESCRIPTIONS: Record<
  TutorActivityMode,
  { shortHint: string; starterLead: string; placeholder: string }
> = {
  "Tutor Me": {
    shortHint: "Guided Socratic questions across every checkpoint.",
    starterLead: "Walk through your thinking step by step:",
    placeholder: "Walk through your reasoning step by step...",
  },
  "Quiz Me": {
    shortHint: "Focused checkpoint challenges to test recall under pressure.",
    starterLead: "Quick diagnostic check—prove each checkpoint:",
    placeholder: "Answer the diagnostic checkpoint question directly...",
  },
  "Explain Back": {
    shortHint: "Feynman mode—teach the core concept back in your own plain words.",
    starterLead: "Teach this concept back as if explaining to a classmate:",
    placeholder: "Explain the concept clearly in plain words...",
  },
  "Code & Logic Coach": {
    shortHint: "Trace exact variables, bounds, transitions, and complexity.",
    starterLead: "Trace every state variable, boundary update, and step:",
    placeholder: "Trace state values, formulas, or step updates...",
  },
};

export interface TutorChatPaneProps {
  activeTopic: ConceptCardData;
  tutorMode: TutorActivityMode;
  onTutorModeChange: (mode: TutorActivityMode) => void;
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

function getHelperChips(
  activeTopic: ConceptCardData,
  tutorMode: TutorActivityMode
): readonly string[] {
  const modePrefixChip: Record<TutorActivityMode, string> = {
    "Tutor Me": "",
    "Quiz Me": "Quiz answer: ",
    "Explain Back": "In my own words: ",
    "Code & Logic Coach": "Trace state: ",
  };

  const prefix = modePrefixChip[tutorMode];
  const baseChips = (() => {
    if (activeTopic.id === "binary-search") {
      return ["low = ", "high = ", "mid = ", "array[mid] = ", "Iteration 1: "];
    }
    switch (activeTopic.subject) {
      case "DSA & Coding":
        return ["Step 1: ", "Stack: ", "push ", "pop ", "Time complexity: "];
      case "Mathematics":
      case "Physics":
      case "Chemistry":
        return ["Step 1: ", "Given: ", "Formula: ", "Therefore, "];
      default:
        return ["Key cause: ", "Stage 1: ", "Because ", "Result: "];
    }
  })();

  return prefix ? [prefix, ...baseChips] : baseChips;
}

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

export function TutorChatPane({
  activeTopic,
  tutorMode,
  onTutorModeChange,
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
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const lastSpokenMessageIdRef = useRef<string | null>(null);

  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const helperChips = getHelperChips(activeTopic, tutorMode);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback(
    (text: string) => {
      if (
        !voiceEnabled ||
        typeof window === "undefined" ||
        !("speechSynthesis" in window)
      ) {
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            /samantha|aria|ava|jenny|google.*english|zira/i.test(v.name)
        ) ?? voices.find((v) => v.lang.startsWith("en"));
      if (preferred) {
        utterance.voice = preferred;
      }
      utterance.rate = 1.02;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [voiceEnabled]
  );

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [state.messages.length, isLoading, state.isCompleted]);

  useEffect(() => {
    const latest = state.messages.at(-1);
    if (
      latest &&
      latest.role === "tutor" &&
      latest.id !== lastSpokenMessageIdRef.current
    ) {
      lastSpokenMessageIdRef.current = latest.id;
      speakText(latest.content);
    }
  }, [state.messages, speakText]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      stopSpeaking();
    };
  }, [stopSpeaking]);

  function handleToggleListening() {
    if (inputDisabled) {
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    stopSpeaking();
    setVoiceNotice(null);

    type SpeechRecognitionCtor = new () => {
      continuous: boolean;
      interimResults: boolean;
      lang: string;
      onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice(
        "Voice dictation is unavailable in this browser. Type your reasoning below instead."
      );
      return;
    }

    const recognition = new SpeechRec();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    const baseDraft = draftMessage.trim();

    recognition.onresult = (event) => {
      const parts: string[] = [];
      for (let i = 0; i < event.results.length; i++) {
        const piece = event.results[i]?.[0]?.transcript?.trim();
        if (piece) {
          parts.push(piece);
        }
      }
      const spoken = parts.join(" ");
      if (spoken) {
        onDraftChange(baseDraft ? `${baseDraft} ${spoken}` : spoken);
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
      setVoiceNotice(
        "Microphone capture interrupted. Check mic permissions or type below."
      );
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!inputDisabled) {
      onSubmitMessage();
    }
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

  function handleJumpToVisualStage() {
    document
      .getElementById("visual-stage-pane")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section
      id="tutor-chat-pane"
      aria-label="Brainy Tutor Socratic Workspace"
      className="flex min-w-0 flex-col rounded-2xl border border-[#EAD5C8] bg-white shadow-sm"
    >
      <div className="space-y-3 border-b border-[#F3E2D8] p-4 md:px-6 md:py-4">
        <div
          role="tablist"
          aria-label="Switch workspace pane"
          className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#EAD5C8] bg-[#FDF2EC] p-1 lg:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={false}
            onClick={handleJumpToVisualStage}
            className="min-h-12 cursor-pointer rounded-lg px-3 py-2 text-xs font-bold text-[#6E5347] transition hover:bg-white/70 hover:text-[#2C1B14]"
          >
            🎨 Visual Stage
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={true}
            onClick={() => textareaRef.current?.focus()}
            className="min-h-12 cursor-pointer rounded-lg bg-[#2C1B14] px-3 py-2 text-xs font-bold text-white shadow-2xs"
          >
            💬 Tutor Chat
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              id="tutor-mode-label"
              className="text-[11px] font-bold tracking-wider text-[#6E5347] uppercase"
            >
              Coaching Mode
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (voiceEnabled) {
                    stopSpeaking();
                    setVoiceEnabled(false);
                  } else {
                    setVoiceEnabled(true);
                  }
                }}
                aria-pressed={voiceEnabled}
                aria-label={
                  voiceEnabled ? "Mute tutor voice" : "Turn tutor voice on"
                }
                className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  voiceEnabled
                    ? "border-[#D96B43] bg-[#FDF2EC] text-[#C85B32]"
                    : "border-[#EAD5C8] bg-white text-[#6E5347] hover:bg-[#FFF5F0]"
                }`}
              >
                <span>
                  {voiceEnabled
                    ? isSpeaking
                      ? "🔊 Speaking"
                      : "🔊 Voice On"
                    : "🔇 Voice Off"}
                </span>
              </button>

              <button
                type="button"
                onClick={onShowSolution}
                disabled={inputDisabled}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-[#D96B43] bg-[#FFF5F0] px-4 py-1.5 text-xs font-bold text-[#C85B32] transition hover:bg-[#F9E6DC] focus:outline-none focus:ring-2 focus:ring-[#D96B43] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Show Solution
              </button>
            </div>
          </div>

          <div
            role="radiogroup"
            aria-labelledby="tutor-mode-label"
            className="flex flex-nowrap gap-1.5 overflow-x-auto rounded-xl border border-[#EAD5C8] bg-[#FDF2EC] p-1 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap"
          >
            {TUTOR_MODES.map((mode) => {
              const isSelected = tutorMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={state.isCompleted || isLoading}
                  onClick={() => onTutorModeChange(mode)}
                  className={`min-h-11 shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-[#D96B43] disabled:cursor-not-allowed disabled:opacity-55 ${
                    isSelected
                      ? "bg-[#2C1B14] text-white shadow-2xs"
                      : "text-[#5B4236] hover:bg-white/80 hover:text-[#2C1B14]"
                  }`}
                >
                  {mode}
                </button>
              );
            })}
          </div>

          <p className="text-[11px] font-medium text-[#6E5347]">
            <strong className="text-[#2C1B14]">{tutorMode}:</strong>{" "}
            {MODE_DESCRIPTIONS[tutorMode].shortHint}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-[#6E5347]">
              Turn {state.turnCount}/{MAX_TURNS}
            </span>
            <ol aria-label="Turn progress" className="flex items-center gap-1.5">
              {[1, 2, 3].map((step) => {
                const isDone = step <= state.turnCount;
                const isActive =
                  !state.isCompleted && step === state.turnCount + 1;
                const isLockedFuture = !isDone && !isActive;

                return (
                  <li
                    key={step}
                    className={`flex h-6 items-center gap-1 rounded-full border px-2 text-[11px] font-semibold transition-all duration-300 ${
                      isDone
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : isActive
                          ? "border-[#D96B43] bg-[#FDF2EC] text-[#C85B32] ring-2 ring-[#D96B43]/30"
                          : "border-[#EAD5C8] bg-[#FFF5F0] text-[#9A7F72]"
                    }`}
                  >
                    {isDone ? (
                      <CheckIcon />
                    ) : isActive ? (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#D96B43]"
                      />
                    ) : (
                      isLockedFuture && <LockIcon />
                    )}
                    <span>Turn {step}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[#6E5347]">
              Hints: {state.hintCount} / {maxHints}
            </span>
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
                  className={`inline-flex h-6 items-center gap-1 rounded-full border px-2 text-[11px] font-semibold transition-all duration-300 ${
                    isLockedByClarification
                      ? "border-[#EAD5C8] bg-[#F9E6DC]/60 text-[#9A7F72] line-through"
                      : isUsed
                        ? "scale-105 border-amber-300 bg-amber-100 text-amber-900 shadow-2xs"
                        : "border-[#EAD5C8] bg-white text-[#5B4236]"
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

      <div className="flex-1 space-y-4 p-4 md:p-6">
        <TutorMessageList
          messages={state.messages}
          tutorMode={tutorMode}
          modeLead={MODE_DESCRIPTIONS[tutorMode].starterLead}
          starterPrompt={activeTopic.starterPrompt}
          practiceQuestion={activeTopic.practiceQuestion}
          topicTitle={activeTopic.title}
          checkpoints={activeTopic.checkpoints}
          onQuickPrompt={(text) => {
            onDraftChange(text);
            requestAnimationFrame(() => textareaRef.current?.focus());
          }}
        />

        {isLoading && (
          <div
            role="status"
            className="animate-message-in flex items-center gap-3 rounded-xl border border-[#EAD5C8] bg-[#FDF2EC] px-4 py-3 text-sm font-medium text-[#C85B32]"
          >
            <span className="flex items-center gap-1" aria-hidden="true">
              <span className="h-2 w-2 animate-bounce rounded-full bg-[#D96B43] [animation-delay:0ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-[#D96B43] [animation-delay:150ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-[#D96B43] [animation-delay:300ms]" />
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
              className="inline-flex min-h-12 shrink-0 cursor-pointer items-center px-2 text-xs font-semibold text-rose-700 underline hover:text-rose-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {state.isCompleted && state.summary && (
          <SummaryCard
            summary={state.summary}
            activeTopic={activeTopic}
            turnCount={state.turnCount}
            hintCount={state.hintCount}
            onReset={onReset}
          />
        )}

        <div ref={chatEndRef} />
      </div>

      <form
        onSubmit={handleFormSubmit}
        className="sticky bottom-0 z-10 border-t border-[#EAD5C8] bg-white p-4 pb-[max(4.75rem,env(safe-area-inset-bottom))] sm:pb-4 md:px-6"
      >
        <div className="mb-2.5 flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="mr-1 shrink-0 text-[11px] font-medium text-[#6E5347]">
            Quick insert:
          </span>
          {helperChips.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={inputDisabled}
              onClick={() => handleInsertChip(chip)}
              className="inline-flex min-h-12 shrink-0 cursor-pointer items-center rounded-lg border border-[#EAD5C8] bg-[#FFF5F0] px-3 py-1.5 font-mono text-xs font-medium text-[#5B4236] transition hover:border-[#D96B43] hover:bg-[#F9E6DC] hover:text-[#C85B32] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {chip.trimEnd()}
            </button>
          ))}
        </div>

        <label htmlFor="learner-explanation-input" className="sr-only">
          Your explanation
        </label>
        {!state.isCompleted && draftMessage.trim().length === 0 && (
          <p className="mb-2 text-[11px] font-medium text-[#6E5347]">
            Write or speak your response for <strong>{tutorMode}</strong> above
            before submitting (submitting blank uses a turn redirect).
          </p>
        )}
        {voiceNotice && (
          <p className="mb-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-900">
            {voiceNotice}
          </p>
        )}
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
                : `${MODE_DESCRIPTIONS[tutorMode].placeholder} (Enter to submit)`
            }
            className="w-full resize-none rounded-xl border border-[#EAD5C8] bg-white px-3.5 py-2.5 text-base text-[#2C1B14] placeholder:text-[#9A7F72] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20 disabled:cursor-not-allowed disabled:bg-[#F9E6DC]/50 disabled:text-[#6E5347] sm:text-sm"
          />
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={handleToggleListening}
              disabled={inputDisabled}
              aria-pressed={isListening}
              aria-label={
                isListening ? "Stop voice input" : "Speak your reasoning"
              }
              className={`inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-3.5 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                isListening
                  ? "animate-pulse border-rose-400 bg-rose-50 text-rose-800"
                  : "border-[#EAD5C8] bg-[#FFF5F0] text-[#5B4236] hover:bg-[#F9E6DC]"
              }`}
            >
              {isListening ? "🎙️ Listening..." : "🎙️ Speak"}
            </button>
            <button
              type="submit"
              disabled={inputDisabled}
              className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-xl bg-[#D96B43] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#C85B32] focus:outline-none focus:ring-2 focus:ring-[#D96B43] focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#D9B8A6] sm:flex-none"
            >
              {isLoading ? "Sending..." : "Submit"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
