"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  TUTOR_MODES,
  TutorChatPane,
  type TutorActivityMode,
} from "@/components/TutorChatPane";
import { VisualStagePane } from "@/components/VisualStagePane";
import { createInitialRunState } from "@/lib/stateMachine";
import {
  buildCustomSubjectCard,
  DEFAULT_SUBJECT_CARD,
  SUBJECT_DOMAINS,
  SUBJECT_PRESETS,
} from "@/lib/subjects";
import type { ConceptCardData, RunState, SubjectDomain } from "@/lib/types";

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
  data: { state: RunState };
}

interface TutorApiFailure {
  success: false;
  error?: { code?: string; message?: string };
}

type TutorApiResponse = TutorApiSuccess | TutorApiFailure;

interface GenerateTopicApiResponse {
  success: boolean;
  data?: { studyTopic: ConceptCardData };
  error?: { code?: string; message?: string };
}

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
  const [customSubject, setCustomSubject] =
    useState<SubjectDomain>("Custom Notes");
  const [customTitle, setCustomTitle] = useState("");
  const [customInput, setCustomInput] = useState("");
  const [manualQuestion, setManualQuestion] = useState("");
  const [isGeneratingTopic, setIsGeneratingTopic] = useState(false);
  const [customModalError, setCustomModalError] = useState<string | null>(null);

  // Hydrate initial subject or custom topic from URL params / sessionStorage safely on client
  useEffect(() => {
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
        // Ignore malformed storage and open modal cleanly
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
      setActiveTopic(matching[0]);
      setRunState(createInitialRunState());
      setDraftMessage("");
      setErrorMessage(null);
    }
  }

  function handleSelectPresetId(presetId: string) {
    if (isTopicLocked) {
      return;
    }
    const found = SUBJECT_PRESETS.find((preset) => preset.id === presetId);
    if (!found) {
      return;
    }
    setActiveTopic(found);
    setRunState(createInitialRunState());
    setDraftMessage("");
    setErrorMessage(null);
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
        headers: { "Content-Type": "application/json" },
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
  }

  async function handleGenerateCustomTopic() {
    if (!customInput.trim()) {
      setCustomModalError(
        "Please paste study notes, a problem, equation, code snippet, or historical event."
      );
      return;
    }

    setIsGeneratingTopic(true);
    setCustomModalError(null);

    try {
      const response = await fetch("/api/generate-topic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: customSubject,
          customInput: customTitle.trim()
            ? `Topic: ${customTitle.trim()}\n\n${customInput.trim()}`
            : customInput.trim(),
        }),
      });

      const payload = (await response.json()) as GenerateTopicApiResponse;
      if (!response.ok || !payload.success || !payload.data?.studyTopic) {
        setCustomModalError(
          payload.error?.message ||
            "Could not generate a Study Card automatically. You can enter a practice question manually below."
        );
        return;
      }

      setActiveTopic(payload.data.studyTopic);
      setRunState(createInitialRunState());
      setDraftMessage("");
      setErrorMessage(null);
      setIsCustomModalOpen(false);
    } catch {
      setCustomModalError(
        "Network error reaching /api/generate-topic. You can still apply notes manually below."
      );
    } finally {
      setIsGeneratingTopic(false);
    }
  }

  function handleApplyManualCustomTopic() {
    if (!customInput.trim()) {
      setCustomModalError("Please paste your study notes.");
      return;
    }
    if (!manualQuestion.trim()) {
      setCustomModalError(
        "Please enter a practice question for manual mode, or click 'Generate Study Card & Visual Trace'."
      );
      return;
    }

    const card = buildCustomSubjectCard({
      title: customTitle,
      notes: customInput,
      practiceQuestion: manualQuestion,
      subject: customSubject,
    });
    setActiveTopic(card);
    setRunState(createInitialRunState());
    setDraftMessage("");
    setErrorMessage(null);
    setIsCustomModalOpen(false);
  }

  const isCustomActive = !SUBJECT_PRESETS.some(
    (preset) => preset.id === activeTopic.id
  );

  return (
    <div className="min-h-screen bg-[#FDF2EC]">
      {/* Top Navigation & Subject/Topic Bar */}
      <header className="border-b border-[#EAD5C8] bg-white">
        <div className="mx-auto max-w-7xl space-y-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center rounded-lg border border-[#EAD5C8] bg-[#FDF2EC] px-2.5 py-1.5 text-xs font-semibold text-[#2C1B14] transition hover:bg-[#F9E6DC]"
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
                disabled={isTopicLocked}
                onClick={() => {
                  setCustomModalError(null);
                  setIsCustomModalOpen(true);
                }}
                className="inline-flex cursor-pointer items-center rounded-xl bg-[#D96B43] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#C85B32] focus:outline-none focus:ring-2 focus:ring-[#D96B43] disabled:cursor-not-allowed disabled:opacity-50"
              >
                + Study Custom Problem / Notes
              </button>
            </div>
          </div>

          {/* Subject Filter Pills + Preset Dropdown */}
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
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#D96B43] disabled:cursor-not-allowed disabled:opacity-55 ${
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

            <div className="flex items-center gap-2">
              <label
                htmlFor="preset-topic-select"
                className="text-xs font-semibold text-[#6E5347]"
              >
                Preset:
              </label>
              <select
                id="preset-topic-select"
                disabled={isTopicLocked}
                value={isCustomActive ? "" : activeTopic.id}
                onChange={(e) => handleSelectPresetId(e.target.value)}
                className="max-w-xs rounded-xl border border-[#EAD5C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#2C1B14] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-60"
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

      {/* Main 60/40 Split-Pane Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div>
            <VisualStagePane
              activeTopic={activeTopic}
              isCompleted={runState.isCompleted}
              draftMessage={draftMessage}
              messages={runState.messages}
            />
          </div>
          <div>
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

      {/* Custom Study Problem / Notes Generator Modal */}
      {isCustomModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-study-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C1B14]/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAD5C8] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2
                  id="custom-study-modal-title"
                  className="text-lg font-bold text-[#2C1B14]"
                >
                  Study Custom Problem or Notes
                </h2>
                <p className="mt-1 text-xs text-[#6E5347]">
                  Paste any equation, code snippet, chemical reaction,
                  historical event, or lecture notes to build a Socratic Study
                  Card and AlgoVision step trace.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCustomModalOpen(false)}
                className="cursor-pointer rounded-lg px-2 py-1 text-sm font-semibold text-[#6E5347] hover:bg-[#FDF2EC]"
              >
                Close
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="custom-subject-select"
                    className="block text-xs font-semibold text-[#2C1B14]"
                  >
                    Subject Domain
                  </label>
                  <select
                    id="custom-subject-select"
                    value={customSubject}
                    onChange={(e) =>
                      setCustomSubject(e.target.value as SubjectDomain)
                    }
                    className="mt-1 w-full rounded-xl border border-[#EAD5C8] bg-white px-3 py-2 text-sm text-[#2C1B14] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20"
                  >
                    {SUBJECT_DOMAINS.map((domain) => (
                      <option key={domain} value={domain}>
                        {domain}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="custom-topic-title"
                    className="block text-xs font-semibold text-[#2C1B14]"
                  >
                    Topic Title (optional)
                  </label>
                  <input
                    id="custom-topic-title"
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="e.g., Snell's Law or Merge Sort"
                    className="mt-1 w-full rounded-xl border border-[#EAD5C8] px-3 py-2 text-sm text-[#2C1B14] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="custom-study-input"
                  className="block text-xs font-semibold text-[#2C1B14]"
                >
                  Problem, Equation, Code, or Pasted Lecture Notes *
                </label>
                <textarea
                  id="custom-study-input"
                  rows={6}
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="Paste any study material or problem prompt here..."
                  className="mt-1 w-full rounded-xl border border-[#EAD5C8] px-3 py-2 text-sm text-[#2C1B14] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-manual-question"
                  className="block text-xs font-semibold text-[#2C1B14]"
                >
                  Manual Practice Question (only required if applying without
                  AI generation)
                </label>
                <textarea
                  id="custom-manual-question"
                  rows={2}
                  value={manualQuestion}
                  onChange={(e) => setManualQuestion(e.target.value)}
                  placeholder="Optional custom question when clicking 'Use Notes Directly'..."
                  className="mt-1 w-full rounded-xl border border-[#EAD5C8] px-3 py-2 text-sm text-[#2C1B14] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20"
                />
              </div>

              {customModalError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
                >
                  {customModalError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={isGeneratingTopic}
                  onClick={handleApplyManualCustomTopic}
                  className="cursor-pointer rounded-xl border border-[#EAD5C8] bg-white px-4 py-2 text-xs font-semibold text-[#2C1B14] hover:bg-[#FDF2EC] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Use Notes Directly
                </button>
                <button
                  type="button"
                  disabled={isGeneratingTopic}
                  onClick={() => void handleGenerateCustomTopic()}
                  className="cursor-pointer rounded-xl bg-[#D96B43] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#C85B32] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isGeneratingTopic
                    ? "Generating Study Card..."
                    : "Generate Study Card & Visual Trace"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
