"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { GeminiKeyModal } from "@/components/GeminiKeyModal";
import { StudyCoachPane } from "@/components/StudyCoachPane";
import { WhiteboardPane } from "@/components/WhiteboardPane";
import { useHybridStudySync } from "@/hooks/useHybridStudySync";
import {
  buildGeminiRequestHeaders,
  getStoredGeminiKey,
} from "@/lib/clientKeyStorage";
import {
  createInitialRunState,
  STUDY_ONLY_REDIRECT_REPLY,
} from "@/lib/stateMachine";
import {
  buildCustomSubjectCard,
  buildWhiteboardFromCard,
  getDefaultExampleForSubject,
  SUBJECT_DOMAINS,
  SUBJECT_PRESETS,
} from "@/lib/subjects";
import type {
  ConceptCardData,
  RunState,
  SubjectDomain,
  WhiteboardData,
} from "@/lib/types";

const SUBJECT_PILLS: readonly Exclude<SubjectDomain, "Custom Notes">[] = [
  "DSA & Coding",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
  "Geography",
];

interface TutorEndpointResponse {
  success: boolean;
  data?: {
    state: RunState;
    hintsUsed?: number;
    autoRevealed?: boolean;
    isOffTopic?: boolean;
    tutorReply?: string;
    whiteboard?: WhiteboardData;
  };
  error?: { code?: string; message?: string };
}

interface TopicToolsEndpointResponse {
  success: boolean;
  data?: {
    toolType: string;
    question: string;
    studyTopic: ConceptCardData;
    whiteboard?: WhiteboardData;
  };
  error?: { code?: string; message?: string };
}

function isExplainMeCommand(text: string): boolean {
  return /^(please\s+)?explain(\s+me|\s+this|\s+the\s+topic|\s+concept)?[.!?]*$/i.test(
    text.trim()
  );
}

export default function StudyWorkspacePage() {
  const {
    studentProfile,
    selectedSubject,
    setSelectedSubject,
    activeTopic,
    setActiveTopic,
    userNotes,
    setUserNotes,
    runState,
    setRunState,
    whiteboardData,
    setWhiteboardData,
    isWhiteboardOpen,
    setIsWhiteboardOpen,
    isAiGeneratedBoard,
    setIsAiGeneratedBoard,
    customTopics,
    registerCustomTopic,
    syncStatus,
    lastSyncMessage,
    lastSyncedAt,
    syncNow,
    logoutAndSync,
  } = useHybridStudySync();

  const [whiteboardPulse, setWhiteboardPulse] = useState(0);

  const [draftMessage, setDraftMessage] = useState("");
  const [isLoadingTutor, setIsLoadingTutor] = useState(false);
  const [isLoadingTool, setIsLoadingTool] = useState(false);
  const [offTopicWarning, setOffTopicWarning] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Mobile pane tab ("whiteboard" vs "coach")
  const [mobileTab, setMobileTab] = useState<"whiteboard" | "coach">(
    "whiteboard"
  );

  // "+ Add Topic" Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newSubject, setNewSubject] = useState<SubjectDomain>("DSA & Coding");
  const [newTopicName, setNewTopicName] = useState("");
  const [newTopicNotes, setNewTopicNotes] = useState("");
  const [isCreatingTopic, setIsCreatingTopic] = useState(false);
  const [addModalError, setAddModalError] = useState<string | null>(null);

  // Optional GroqCloud key modal
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [hasPersonalKey, setHasPersonalKey] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    setHasPersonalKey(Boolean(getStoredGeminiKey()));
  }, []);

  const subjectExamples = useMemo(
    () => SUBJECT_PRESETS.filter((preset) => preset.subject === selectedSubject),
    [selectedSubject]
  );

  function loadTopicIntoWorkspace(
    topic: ConceptCardData,
    options: {
      notes?: string;
      openWhiteboard?: boolean;
      aiGenerated?: boolean;
    } = {}
  ) {
    setActiveTopic(topic);
    if (options.notes !== undefined) {
      setUserNotes(options.notes);
    }
    setRunState(createInitialRunState("solve"));
    setWhiteboardData(topic.whiteboard ?? buildWhiteboardFromCard(topic));
    setIsWhiteboardOpen(options.openWhiteboard ?? true);
    setIsAiGeneratedBoard(Boolean(options.aiGenerated));
    if (options.openWhiteboard) {
      setWhiteboardPulse((prev) => prev + 1);
    }
    setDraftMessage("");
    setOffTopicWarning(null);
    setErrorMessage(null);
  }

  function handleSelectSubject(subject: Exclude<SubjectDomain, "Custom Notes">) {
    setSelectedSubject(subject);
    const defaultTopic = getDefaultExampleForSubject(subject);
    loadTopicIntoWorkspace(defaultTopic, {
      notes: "",
      openWhiteboard: true,
      aiGenerated: false,
    });
  }

  async function callTutorAction(params: {
    action: "explain" | "check_answer" | "explain_full";
    learnerMessage: string;
    clearDraftOnSuccess?: boolean;
  }) {
    if (isLoadingTutor || isLoadingTool) {
      return;
    }

    setIsLoadingTutor(true);
    setErrorMessage(null);
    setOffTopicWarning(null);

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: buildGeminiRequestHeaders(),
        body: JSON.stringify({
          action: params.action,
          learnerMessage: params.learnerMessage,
          activeTopic,
          runState,
        }),
      });

      const payload = (await response.json()) as TutorEndpointResponse;
      if (!response.ok || !payload.success || !payload.data?.state) {
        setErrorMessage(
          payload.error?.message ||
            "Could not reach the Study Coach right now. Please try again."
        );
        return;
      }

      const { state, whiteboard, isOffTopic, tutorReply, autoRevealed } =
        payload.data;
      setRunState(state);

      if (isOffTopic) {
        setOffTopicWarning(tutorReply || STUDY_ONLY_REDIRECT_REPLY);
      }

      if (whiteboard) {
        setWhiteboardData(whiteboard);
        setIsAiGeneratedBoard(true);
      }

      const shouldPulseBoard =
        params.action === "explain" ||
        params.action === "explain_full" ||
        Boolean(autoRevealed) ||
        Boolean(state.autoRevealed);

      setIsWhiteboardOpen(true);
      if (shouldPulseBoard) {
        setWhiteboardPulse((prev) => prev + 1);
      }

      if (params.clearDraftOnSuccess) {
        setDraftMessage("");
      }
    } catch {
      setErrorMessage(
        "Network error contacting /api/tutor. Please check your connection."
      );
    } finally {
      setIsLoadingTutor(false);
    }
  }

  async function callTopicTool(toolType: "quiz_me" | "similar_question") {
    if (isLoadingTutor || isLoadingTool) {
      return;
    }

    setIsLoadingTool(true);
    setErrorMessage(null);
    setOffTopicWarning(null);

    try {
      const response = await fetch("/api/topic-tools", {
        method: "POST",
        headers: buildGeminiRequestHeaders(),
        body: JSON.stringify({
          toolType,
          subject: activeTopic.subject ?? selectedSubject,
          topicName: activeTopic.title,
          userNotes,
          activeTopic,
        }),
      });

      const payload = (await response.json()) as TopicToolsEndpointResponse;
      if (!response.ok || !payload.success || !payload.data?.studyTopic) {
        setErrorMessage(
          payload.error?.message ||
            "Could not generate a new question right now. Please try again."
        );
        return;
      }

      loadTopicIntoWorkspace(payload.data.studyTopic, {
        openWhiteboard: true,
        aiGenerated: true,
      });
    } catch {
      setErrorMessage(
        "Network error contacting /api/topic-tools. Please try again."
      );
    } finally {
      setIsLoadingTool(false);
    }
  }

  async function handleCreateTopic() {
    if (!newTopicName.trim() && !newTopicNotes.trim()) {
      setAddModalError(
        "Please enter a topic name or paste your study notes to start."
      );
      return;
    }

    setIsCreatingTopic(true);
    setAddModalError(null);

    try {
      const response = await fetch("/api/topic-tools", {
        method: "POST",
        headers: buildGeminiRequestHeaders(),
        body: JSON.stringify({
          toolType: "add_topic",
          subject: newSubject,
          topicName: newTopicName.trim(),
          userNotes: newTopicNotes.trim(),
        }),
      });

      const payload = (await response.json()) as TopicToolsEndpointResponse;
      if (!response.ok || !payload.success || !payload.data?.studyTopic) {
        setAddModalError(
          payload.error?.message ||
            "Could not generate your topic automatically right now."
        );
        return;
      }

      setSelectedSubject(newSubject);
      registerCustomTopic(payload.data.studyTopic, newTopicNotes.trim());
      loadTopicIntoWorkspace(payload.data.studyTopic, {
        notes: newTopicNotes.trim(),
        openWhiteboard: true,
        aiGenerated: true,
      });
      setIsAddModalOpen(false);
      setNewTopicName("");
      setNewTopicNotes("");
    } catch {
      setAddModalError(
        "Network error contacting /api/topic-tools. Try checking your GroqCloud key or internet connection."
      );
    } finally {
      setIsCreatingTopic(false);
    }
  }

  function handleOfflineFallbackTopic() {
    if (!newTopicName.trim() && !newTopicNotes.trim()) {
      setAddModalError("Please enter a topic name or study notes first.");
      return;
    }
    const card = buildCustomSubjectCard({
      title: newTopicName || "Custom Study Topic",
      notes: newTopicNotes || newTopicName,
      practiceQuestion: `Explain the core rules and walk through an example for ${newTopicName.trim() || "your study notes"}.`,
      subject: newSubject,
    });
    setSelectedSubject(newSubject);
    registerCustomTopic(card, newTopicNotes.trim());
    loadTopicIntoWorkspace(card, {
      notes: newTopicNotes.trim(),
      openWhiteboard: true,
      aiGenerated: true,
    });
    setIsAddModalOpen(false);
    setNewTopicName("");
    setNewTopicNotes("");
  }

  function handleCoachSubmit() {
    if (isExplainMeCommand(draftMessage)) {
      setMobileTab("whiteboard");
      void callTutorAction({
        action: "explain",
        learnerMessage: "explain me",
        clearDraftOnSuccess: true,
      });
      return;
    }

    void callTutorAction({
      action: "check_answer",
      learnerMessage: draftMessage,
      clearDraftOnSuccess: true,
    });
  }

  return (
    <div className="min-h-screen bg-[#F3F9F6] text-[#14241E]">
      {/* Sleek Single-Row Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#D7E8E0] bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Left: <- Home + StudyForge AI Pill */}
            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                className="inline-flex min-h-9 items-center rounded-full px-2.5 py-1 text-xs font-bold text-[#4B6158] transition hover:bg-[#EDF6F2] hover:text-[#133A2C]"
              >
                ← Home
              </Link>

              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl border border-[#D7E8E0] bg-[#EDF6F2] px-3 py-1.5 text-xs font-extrabold text-[#133A2C]"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="text-[#247A57]"
                >
                  <path
                    d="M4 6.5C4 5.12 5.12 4 6.5 4H12V19.5H6.5C5.12 19.5 4 18.38 4 17V6.5Z"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M20 6.5C20 5.12 18.88 4 17.5 4H12V19.5H17.5C18.88 19.5 20 18.38 20 17V6.5Z"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>StudyForge AI</span>
              </Link>
            </div>

            {/* Center: 7 Subject Tabs */}
            <div
              role="group"
              aria-label="Study subjects"
              className="flex flex-wrap items-center gap-1.5"
            >
              {SUBJECT_PILLS.map((subject) => {
                const isSelected = selectedSubject === subject;
                return (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => handleSelectSubject(subject)}
                    aria-pressed={isSelected}
                    className={`min-h-9 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      isSelected
                        ? "bg-[#133A2C] text-white shadow-2xs"
                        : "border border-[#D7E8E0] bg-[#F7FBF9] text-[#14241E] hover:border-[#247A57] hover:bg-[#EDF6F2]"
                    }`}
                  >
                    {subject}
                  </button>
                );
              })}
            </div>

            {/* Right: + Add Topic CTA */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAddModalError(null);
                  setNewSubject(selectedSubject);
                  setIsAddModalOpen(true);
                }}
                className="sf-btn-primary inline-flex min-h-9 cursor-pointer items-center rounded-full px-4 py-1.5 text-xs font-extrabold shadow-xs focus:outline-none focus:ring-2 focus:ring-[#247A57] focus:ring-offset-2"
              >
                + Add Topic
              </button>
            </div>
          </div>

          {/* Subtle Session + Example Presets + Sync + Log Out Row */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#D7E8E0]/60 pt-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5EF] px-2.5 py-0.5 font-bold text-[#133A2C]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#247A57]" />
                {studentProfile.isGuest
                  ? studentProfile.name === "Learner" ||
                    studentProfile.name === "Guest Learner"
                    ? "Guest Sandbox"
                    : `Guest · ${studentProfile.name}`
                  : `Hi, ${studentProfile.name}`}
              </span>

              <span
                title={
                  lastSyncedAt
                    ? `Last synced: ${new Date(lastSyncedAt).toLocaleTimeString()}`
                    : lastSyncMessage ?? "Changes save immediately to localStorage"
                }
                className={`rounded-full border px-2.5 py-0.5 font-semibold ${
                  syncStatus === "synced"
                    ? "border-[#A7DFC5] bg-[#E8F5EF] text-[#133A2C]"
                    : "border-[#D7E8E0] bg-[#F3F9F6] text-[#4B6158]"
                }`}
              >
                {syncStatus === "syncing"
                  ? "Syncing..."
                  : syncStatus === "synced"
                    ? "Cloud Synced ✓"
                    : "Local Saved · Syncs on Exit"}
              </span>

              <button
                type="button"
                onClick={() => void syncNow({ manual: true })}
                disabled={syncStatus === "syncing"}
                className="cursor-pointer rounded-full border border-[#247A57]/35 bg-white px-2.5 py-0.5 font-bold text-[#133A2C] transition hover:border-[#247A57] hover:bg-[#E8F5EF] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Sync Now
              </button>

              {lastSyncMessage && (
                <span className="font-medium text-[#4B6158]">
                  {lastSyncMessage}
                </span>
              )}

              {subjectExamples.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-[#4B6158]">
                    Examples:
                  </span>
                  {subjectExamples.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        loadTopicIntoWorkspace(preset, {
                          notes: "",
                          openWhiteboard: true,
                          aiGenerated: false,
                        })
                      }
                      className={`cursor-pointer rounded-full border px-2.5 py-0.5 font-bold transition ${
                        activeTopic.id === preset.id && !isAiGeneratedBoard
                          ? "border-[#247A57] bg-[#E8F5EF] text-[#133A2C]"
                          : "border-[#D7E8E0] bg-white text-[#4B6158] hover:bg-[#F3F9F6]"
                      }`}
                    >
                      {preset.title.split("(")[0].trim()}
                    </button>
                  ))}
                </div>
              )}

              {customTopics.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-[#4B6158]">
                    My Topics:
                  </span>
                  {customTopics.slice(0, 4).map((entry) => (
                    <button
                      key={entry.topic.id}
                      type="button"
                      onClick={() => {
                        setSelectedSubject(
                          entry.topic.subject ?? "Custom Notes"
                        );
                        loadTopicIntoWorkspace(entry.topic, {
                          notes: entry.userNotes,
                          openWhiteboard: true,
                          aiGenerated: true,
                        });
                      }}
                      className={`cursor-pointer rounded-full border px-2.5 py-0.5 font-bold transition ${
                        activeTopic.id === entry.topic.id
                          ? "border-[#133A2C] bg-[#133A2C] text-white"
                          : "border-[#D7E8E0] bg-white text-[#14241E] hover:bg-[#EDF6F2]"
                      }`}
                    >
                      {entry.topic.title.slice(0, 26)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsKeyModalOpen(true)}
                className={`cursor-pointer font-bold transition ${
                  hasPersonalKey
                    ? "text-[#247A57]"
                    : "text-[#4B6158] hover:text-[#133A2C]"
                }`}
              >
                {hasPersonalKey ? "Personal Key Active" : "GroqCloud API Key"}
              </button>
              <span className="text-[#D7E8E0]" aria-hidden="true">
                |
              </span>
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={() => {
                  setIsLoggingOut(true);
                  void logoutAndSync("/login");
                }}
                className="cursor-pointer font-bold text-[#133A2C] transition hover:text-[#247A57] disabled:opacity-50"
              >
                {isLoggingOut ? "Syncing..." : "Log Out"}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Tab Switcher (<1024px) */}
      <div className="mx-auto max-w-7xl px-4 pt-4 lg:hidden">
        <div
          role="tablist"
          aria-label="Mobile workspace view switcher"
          className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#D7E8E0] bg-white p-1.5 shadow-2xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "whiteboard"}
            onClick={() => setMobileTab("whiteboard")}
            className={`min-h-11 cursor-pointer rounded-xl px-3 py-2 text-xs font-extrabold transition ${
              mobileTab === "whiteboard"
                ? "bg-[#133A2C] text-white shadow-2xs"
                : "text-[#4B6158] hover:bg-[#F3F9F6]"
            }`}
          >
            🎨 Question &amp; Whiteboard
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "coach"}
            onClick={() => setMobileTab("coach")}
            className={`min-h-11 cursor-pointer rounded-xl px-3 py-2 text-xs font-extrabold transition ${
              mobileTab === "coach"
                ? "bg-[#133A2C] text-white shadow-2xs"
                : "text-[#4B6158] hover:bg-[#F3F9F6]"
            }`}
          >
            💬 Study Coach &amp; Answer
          </button>
        </div>
      </div>

      {/* Main Two-Pane Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-5 pb-20 sm:px-6 lg:px-8 lg:pb-10">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          <div
            className={`min-w-0 lg:block lg:w-[54%] ${
              mobileTab === "whiteboard" ? "block" : "hidden"
            }`}
          >
            <WhiteboardPane
              activeTopic={activeTopic}
              userNotes={userNotes}
              whiteboardData={whiteboardData}
              isWhiteboardOpen={isWhiteboardOpen}
              onOpenWhiteboard={() => {
                setIsWhiteboardOpen(true);
                setWhiteboardPulse((prev) => prev + 1);
              }}
              onSimilarQuestion={() => void callTopicTool("similar_question")}
              isLoadingTool={isLoadingTool}
              autoRevealed={Boolean(runState.autoRevealed)}
              isAiGeneratedBoard={isAiGeneratedBoard}
              highlightPulse={whiteboardPulse}
            />
          </div>

          <div
            className={`min-w-0 lg:block lg:w-[46%] ${
              mobileTab === "coach" ? "block" : "hidden"
            }`}
          >
            <StudyCoachPane
              activeTopic={activeTopic}
              runState={runState}
              draftMessage={draftMessage}
              onDraftChange={setDraftMessage}
              onExplainMe={() => {
                setMobileTab("whiteboard");
                void callTutorAction({
                  action: "explain",
                  learnerMessage: "explain me",
                });
              }}
              onQuizMe={() => void callTopicTool("quiz_me")}
              onSimilarQuestion={() => void callTopicTool("similar_question")}
              onNeedHint={() =>
                void callTutorAction({
                  action: "check_answer",
                  learnerMessage:
                    draftMessage.trim() || "I need a hint on this question.",
                })
              }
              onSubmitAnswer={handleCoachSubmit}
              onExplainFullAnswer={() => {
                setMobileTab("whiteboard");
                void callTutorAction({
                  action: "explain_full",
                  learnerMessage: "",
                });
              }}
              onResetRun={() =>
                loadTopicIntoWorkspace(activeTopic, {
                  openWhiteboard: true,
                  aiGenerated: isAiGeneratedBoard,
                })
              }
              isLoading={isLoadingTutor}
              isLoadingTool={isLoadingTool}
              offTopicWarning={offTopicWarning}
              onDismissWarning={() => setOffTopicWarning(null)}
              errorMessage={errorMessage}
              onDismissError={() => setErrorMessage(null)}
            />
          </div>
        </div>
      </main>

      {/* "+ Add Topic" Modal */}
      {isAddModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-topic-modal-title"
          onClick={() => !isCreatingTopic && setIsAddModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#133A2C]/45 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#D7E8E0] bg-white p-5 shadow-2xl md:p-6"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#D7E8E0] pb-3.5">
              <div>
                <span className="inline-block rounded-full bg-[#E8F5EF] px-2.5 py-0.5 text-[11px] font-bold text-[#247A57]">
                  Custom Topic &amp; Notes
                </span>
                <h2
                  id="add-topic-modal-title"
                  className="mt-1 text-lg font-extrabold text-[#14241E]"
                >
                  + Add Topic &amp; Notes
                </h2>
                <p className="mt-0.5 text-xs text-[#4B6158]">
                  Enter any topic or paste your notes to generate a tailored
                  question, hidden solution, and Whiteboard steps.
                </p>
              </div>
              <button
                type="button"
                disabled={isCreatingTopic}
                onClick={() => setIsAddModalOpen(false)}
                className="min-h-10 cursor-pointer rounded-full px-3 py-1.5 text-xs font-bold text-[#4B6158] hover:bg-[#EDF6F2]"
              >
                Close
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="add-topic-subject"
                  className="block text-xs font-bold text-[#14241E]"
                >
                  Subject
                </label>
                <select
                  id="add-topic-subject"
                  value={newSubject}
                  onChange={(e) =>
                    setNewSubject(e.target.value as SubjectDomain)
                  }
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[#D7E8E0] bg-[#F3F9F6] px-3 py-2 text-base font-semibold text-[#14241E] focus:border-[#247A57] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#247A57]/20 sm:text-sm"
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
                  htmlFor="add-topic-name"
                  className="block text-xs font-bold text-[#14241E]"
                >
                  Topic Name
                </label>
                <input
                  id="add-topic-name"
                  type="text"
                  value={newTopicName}
                  onChange={(e) => setNewTopicName(e.target.value)}
                  placeholder={'e.g., "Binary Search", "Recursion", "Ohm\'s Law", "French Revolution"'}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[#D7E8E0] bg-[#F3F9F6] px-3.5 py-2 text-base text-[#14241E] placeholder:text-[#667C73] focus:border-[#247A57] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#247A57]/20 sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="add-topic-notes"
                  className="block text-xs font-bold text-[#14241E]"
                >
                  Optional Notes
                </label>
                <textarea
                  id="add-topic-notes"
                  rows={4}
                  value={newTopicNotes}
                  onChange={(e) => setNewTopicNotes(e.target.value)}
                  placeholder="Paste your notes here if you have them"
                  className="mt-1.5 w-full rounded-xl border border-[#D7E8E0] bg-[#F3F9F6] px-3.5 py-2.5 text-base text-[#14241E] placeholder:text-[#667C73] focus:border-[#247A57] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#247A57]/20 sm:text-sm"
                />
              </div>

              {addModalError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
                >
                  <p>{addModalError}</p>
                  <button
                    type="button"
                    onClick={handleOfflineFallbackTopic}
                    className="mt-1.5 cursor-pointer font-bold text-rose-800 underline"
                  >
                    Use Notes Offline Instead →
                  </button>
                </div>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-[#D7E8E0] pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={isCreatingTopic}
                  onClick={() => setIsAddModalOpen(false)}
                  className="min-h-11 cursor-pointer rounded-full border border-[#D7E8E0] bg-white px-4 py-2 text-xs font-bold text-[#4B6158] hover:bg-[#F3F9F6]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isCreatingTopic}
                  onClick={() => void handleCreateTopic()}
                  className="sf-btn-primary min-h-11 cursor-pointer rounded-full px-5 py-2 text-xs font-extrabold shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCreatingTopic
                    ? "Building Topic & Whiteboard..."
                    : "Create & Start Studying"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
