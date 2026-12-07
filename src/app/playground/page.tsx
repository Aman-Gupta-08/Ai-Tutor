"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CustomTopicModal } from "@/components/CustomTopicModal";
import { GeminiKeyModal } from "@/components/GeminiKeyModal";
import {
  TUTOR_MODES,
  TutorChatPane,
  type TutorActivityMode,
} from "@/components/TutorChatPane";
import { VisualStagePane } from "@/components/VisualStagePane";
import {
  buildGeminiRequestHeaders,
  getStoredGeminiKey,
} from "@/lib/clientKeyStorage";
import { createInitialRunState } from "@/lib/stateMachine";
import { DEFAULT_SUBJECT_CARD, SUBJECT_PRESETS } from "@/lib/subjects";
import type {
  ConceptCardData,
  RunState,
  SubjectDomain,
  WhiteboardAction,
} from "@/lib/types";

type SubjectFilter = "All" | Exclude<SubjectDomain, "Custom Notes">;

const SUBJECT_FILTER_PILLS: readonly SubjectFilter[] = [
  "All",
  "DSA & Coding",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
  "Geography",
];

const CUSTOM_TOPIC_STORAGE_KEY = "ai_tutor_custom_topic";

interface TutorApiSuccess {
  success: true;
  data: { state: RunState; boardActions?: WhiteboardAction[] };
}

interface TutorApiFailure {
  success: false;
  error?: { code?: string; message?: string };
}

type TutorApiResponse = TutorApiSuccess | TutorApiFailure;

export default function PlaygroundPage() {
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>("All");
  const [activeTopic, setActiveTopic] =
    useState<ConceptCardData>(DEFAULT_SUBJECT_CARD);
  const [tutorMode, setTutorMode] = useState<TutorActivityMode>(TUTOR_MODES[0]);
  const [runState, setRunState] = useState<RunState>(() =>
    createInitialRunState()
  );
  const [draftMessage, setDraftMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [hasPersonalKey, setHasPersonalKey] = useState(false);
  const [boardActions, setBoardActions] = useState<readonly WhiteboardAction[]>([]);
  const [boardActionRevision, setBoardActionRevision] = useState(0);

  useEffect(() => {
    setHasPersonalKey(Boolean(getStoredGeminiKey()));
    const params = new URLSearchParams(window.location.search);
    const openCustom = params.get("custom");
    const subjectParam = params.get("subject");

    if (openCustom === "1") {
      try {
        const stored = window.sessionStorage.getItem(CUSTOM_TOPIC_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as ConceptCardData;
          if (parsed && parsed.title && parsed.practiceQuestion) {
            setActiveTopic(parsed);
            window.sessionStorage.removeItem(CUSTOM_TOPIC_STORAGE_KEY);
            return;
          }
        }
      } catch {
        // Ignore malformed storage and fall back to opening the modal cleanly
      }
      setIsCustomModalOpen(true);
      return;
    }

    if (
      subjectParam &&
      SUBJECT_FILTER_PILLS.includes(subjectParam as SubjectFilter)
    ) {
      const filter = subjectParam as SubjectFilter;
      setSubjectFilter(filter);
      if (filter !== "All") {
        const match = SUBJECT_PRESETS.find((p) => p.subject === filter);
        if (match) {
          setActiveTopic(match);
        }
      }
    }
  }, []);

  const isTopicLocked = runState.turnCount > 0;

  const filteredPresets = useMemo(() => {
    if (subjectFilter === "All") {
      return SUBJECT_PRESETS;
    }
    return SUBJECT_PRESETS.filter((preset) => preset.subject === subjectFilter);
  }, [subjectFilter]);

  function applyNewTopic(topic: ConceptCardData) {
    setActiveTopic(topic);
    setRunState(createInitialRunState());
    setDraftMessage("");
    setErrorMessage(null);
    setBoardActions([]);
    setBoardActionRevision((prev) => prev + 1);
  }

  function handleSelectSubjectFilter(filter: SubjectFilter) {
    if (isTopicLocked) {
      return;
    }
    setSubjectFilter(filter);
    const matching =
      filter === "All"
        ? SUBJECT_PRESETS
        : SUBJECT_PRESETS.filter((preset) => preset.subject === filter);
    if (
      matching.length > 0 &&
      !matching.some((preset) => preset.id === activeTopic.id)
    ) {
      applyNewTopic(matching[0]);
    }
  }

  function handleSelectPresetId(presetId: string) {
    if (isTopicLocked) {
      return;
    }
    const found = SUBJECT_PRESETS.find((preset) => preset.id === presetId);
    if (found) {
      applyNewTopic(found);
    }
  }

  async function submitTurn(triggerShowSolution: boolean) {
    if (isLoading || runState.isCompleted) {
      return;
    }

    const messageToSend = triggerShowSolution ? "" : draftMessage;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: buildGeminiRequestHeaders(),
        body: JSON.stringify({
          learnerMessage: messageToSend,
          triggerShowSolution,
          state: runState,
          activeTopic,
          tutorMode,
        }),
      });

      const payload = (await response.json()) as TutorApiResponse;

      if (!response.ok || !payload.success) {
        const message =
          !payload.success && payload.error?.message
            ? payload.error.message
            : "Tutor Fallback: Unable to process your turn right now. Please try again.";
        setErrorMessage(message);
        return;
      }

      setRunState(payload.data.state);
      if (payload.data.boardActions && payload.data.boardActions.length > 0) {
        setBoardActions(payload.data.boardActions);
        setBoardActionRevision((prev) => prev + 1);
      }
      if (!triggerShowSolution) {
        setDraftMessage("");
      }
    } catch {
      setErrorMessage(
        "Tutor Fallback (Network Error): Could not connect to /api/tutor. Please check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleReset() {
    setRunState(createInitialRunState());
    setDraftMessage("");
    setErrorMessage(null);
    setBoardActions([]);
    setBoardActionRevision((prev) => prev + 1);
  }

  const isCustomActive = !SUBJECT_PRESETS.some(
    (preset) => preset.id === activeTopic.id
  );

  return (
    <div className="min-h-screen bg-[#FDF2EC]">
      <header className="border-b border-[#EAD5C8] bg-white">
        <div className="mx-auto max-w-7xl space-y-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="inline-flex min-h-12 items-center rounded-lg border border-[#EAD5C8] bg-[#FDF2EC] px-3 py-1.5 text-xs font-semibold text-[#2C1B14] transition hover:bg-[#F9E6DC]"
              >
                ← Home
              </Link>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-[#2C1B14] sm:text-xl">
                  Brainy Tutor · Interactive Study Sandbox
                </h1>
                <p className="text-xs text-[#6E5347] sm:text-sm">
                  Teach, Don&apos;t Tell · AlgoVision + Khanmigo Socratic Study
                  Workspace
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isTopicLocked && (
                <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                  Topic Locked During Active Run
                </span>
              )}
              <button
                type="button"
                onClick={() => setIsKeyModalOpen(true)}
                className={`inline-flex min-h-12 cursor-pointer items-center rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  hasPersonalKey
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-[#EAD5C8] bg-[#FDF2EC] text-[#2C1B14] hover:bg-[#F9E6DC]"
                }`}
              >
                {hasPersonalKey ? "🔑 Personal Key Active" : "🔑 GroqCloud Key"}
              </button>
              <button
                type="button"
                disabled={isTopicLocked}
                onClick={() => setIsCustomModalOpen(true)}
                className="inline-flex min-h-12 cursor-pointer items-center rounded-xl bg-[#D96B43] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#C85B32] focus:outline-none focus:ring-2 focus:ring-[#D96B43] disabled:cursor-not-allowed disabled:opacity-50"
              >
                + Study Custom Problem / Notes
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div
              role="group"
              aria-label="Filter study topics by subject"
              className="flex flex-wrap items-center gap-1.5"
            >
              {SUBJECT_FILTER_PILLS.map((pill) => {
                const active = subjectFilter === pill;
                return (
                  <button
                    key={pill}
                    type="button"
                    disabled={isTopicLocked}
                    onClick={() => handleSelectSubjectFilter(pill)}
                    className={`min-h-10 cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#D96B43] disabled:cursor-not-allowed disabled:opacity-55 ${
                      active
                        ? "bg-[#2C1B14] text-white"
                        : "border border-[#EAD5C8] bg-[#FDF2EC] text-[#2C1B14] hover:bg-[#F9E6DC]"
                    }`}
                  >
                    {pill}
                  </button>
                );
              })}
            </div>

            <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
              <label
                htmlFor="preset-topic-select"
                className="shrink-0 text-xs font-semibold text-[#6E5347]"
              >
                Preset:
              </label>
              <select
                id="preset-topic-select"
                disabled={isTopicLocked}
                value={isCustomActive ? "" : activeTopic.id}
                onChange={(e) => handleSelectPresetId(e.target.value)}
                className="min-h-12 min-w-0 flex-1 rounded-xl border border-[#EAD5C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#2C1B14] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-60 sm:max-w-xs sm:flex-none"
              >
                {isCustomActive && (
                  <option value="">Custom: {activeTopic.title}</option>
                )}
                {filteredPresets.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    [{preset.subject}] {preset.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 sm:pb-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="min-w-0">
            <VisualStagePane
              activeTopic={activeTopic}
              isCompleted={runState.isCompleted}
              draftMessage={draftMessage}
              messages={runState.messages}
              boardActions={boardActions}
              boardActionRevision={boardActionRevision}
            />
          </div>
          <div className="min-w-0">
            <TutorChatPane
              activeTopic={activeTopic}
              tutorMode={tutorMode}
              onTutorModeChange={setTutorMode}
              state={runState}
              draftMessage={draftMessage}
              onDraftChange={setDraftMessage}
              onSubmitMessage={() => void submitTurn(false)}
              onShowSolution={() => void submitTurn(true)}
              onReset={handleReset}
              isLoading={isLoading}
              errorMessage={errorMessage}
              onDismissError={() => setErrorMessage(null)}
            />
          </div>
        </div>
      </main>

      <CustomTopicModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onTopicCreated={(card) => {
          applyNewTopic(card);
          setIsCustomModalOpen(false);
        }}
        variant="warm"
      />

      <GeminiKeyModal
        isOpen={isKeyModalOpen}
        onClose={() => setIsKeyModalOpen(false)}
        onKeyStatusChange={({ hasPersonalKey: hasKey }) =>
          setHasPersonalKey(hasKey)
        }
      />
    </div>
  );
}
