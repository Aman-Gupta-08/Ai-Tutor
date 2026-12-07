"use client";

import { useEffect, useMemo, useState } from "react";
import { GeminiKeyModal } from "@/components/GeminiKeyModal";
import { StudyCoachPane } from "@/components/StudyCoachPane";
import { StudyCrewAvatar } from "@/components/StudyCrewAvatar";
import { WhiteboardPane } from "@/components/WhiteboardPane";
import {
  buildGeminiRequestHeaders,
  getStoredGeminiKey,
} from "@/lib/clientKeyStorage";
import { createInitialRunState } from "@/lib/stateMachine";
import {
  buildCustomSubjectCard,
  buildWhiteboardFromCard,
  DEFAULT_SUBJECT_CARD,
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

export default function SimpleWhiteboardStudyPage() {
  const [selectedSubject, setSelectedSubject] =
    useState<SubjectDomain>("DSA & Coding");
  const [activeTopic, setActiveTopic] =
    useState<ConceptCardData>(DEFAULT_SUBJECT_CARD);
  const [userNotes, setUserNotes] = useState("");
  const [runState, setRunState] = useState<RunState>(() =>
    createInitialRunState("solve")
  );
  const [whiteboardData, setWhiteboardData] = useState<WhiteboardData | null>(
    () => DEFAULT_SUBJECT_CARD.whiteboard ?? buildWhiteboardFromCard(DEFAULT_SUBJECT_CARD)
  );
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);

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

  // Optional Gemini key modal
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [hasPersonalKey, setHasPersonalKey] = useState(false);

  useEffect(() => {
    setHasPersonalKey(Boolean(getStoredGeminiKey()));
  }, []);

  const subjectExamples = useMemo(
    () => SUBJECT_PRESETS.filter((preset) => preset.subject === selectedSubject),
    [selectedSubject]
  );

  function loadTopicIntoWorkspace(
    topic: ConceptCardData,
    options: { notes?: string; openWhiteboard?: boolean } = {}
  ) {
    setActiveTopic(topic);
    if (options.notes !== undefined) {
      setUserNotes(options.notes);
    }
    setRunState(createInitialRunState("solve"));
    setWhiteboardData(topic.whiteboard ?? buildWhiteboardFromCard(topic));
    setIsWhiteboardOpen(Boolean(options.openWhiteboard));
    setDraftMessage("");
    setOffTopicWarning(null);
    setErrorMessage(null);
  }

  function handleSelectSubject(subject: Exclude<SubjectDomain, "Custom Notes">) {
    setSelectedSubject(subject);
    const defaultTopic = getDefaultExampleForSubject(subject);
    loadTopicIntoWorkspace(defaultTopic, { notes: "", openWhiteboard: false });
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
        setOffTopicWarning(
          tutorReply ||
            "Please stay focused on your topic! Let's get back to studying."
        );
      }

      if (whiteboard) {
        setWhiteboardData(whiteboard);
      }
      if (params.action === "explain" || params.action === "explain_full" || autoRevealed || state.autoRevealed) {
        setIsWhiteboardOpen(true);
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
        openWhiteboard: false,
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
      loadTopicIntoWorkspace(payload.data.studyTopic, {
        notes: newTopicNotes.trim(),
        openWhiteboard: true,
      });
      setIsAddModalOpen(false);
      setNewTopicName("");
      setNewTopicNotes("");
    } catch {
      setAddModalError(
        "Network error contacting /api/topic-tools. Try checking your Gemini key or internet connection."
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
    loadTopicIntoWorkspace(card, {
      notes: newTopicNotes.trim(),
      openWhiteboard: true,
    });
    setIsAddModalOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#FFF8F4] text-[#2B1E16]">
      {/* Clean Beginner-Friendly Top Bar & Subject Pills */}
      <header className="border-b border-[#EAD5C8] bg-white">
        <div className="mx-auto max-w-7xl space-y-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <StudyCrewAvatar memberId="mochi" size="md" />
              <div>
                <h1 className="text-lg font-extrabold tracking-tight text-[#2B1E16] sm:text-xl">
                  StudyCrew <span className="text-[#D96B43]">AI</span>
                </h1>
                <p className="text-xs text-[#6E5347]">
                  Pick a subject or add your own topic — learn with Whiteboard
                  visuals &amp; 3-Hint coaching
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsKeyModalOpen(true)}
                className={`min-h-11 cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  hasPersonalKey
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-[#EAD5C8] bg-[#FFF8F4] text-[#2B1E16] hover:bg-[#FDF2EC]"
                }`}
              >
                {hasPersonalKey ? "🔑 Personal Key" : "🔑 Gemini Key"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAddModalError(null);
                  setNewSubject(selectedSubject);
                  setIsAddModalOpen(true);
                }}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-[#D96B43] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#C85B32] focus:outline-none focus:ring-2 focus:ring-[#D96B43] focus:ring-offset-2"
              >
                + Add Topic
              </button>
            </div>
          </div>

          {/* Subject Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F3E2D8] pt-3">
            <div
              role="group"
              aria-label="Study subjects"
              className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:pb-0"
            >
              {SUBJECT_PILLS.map((subject) => {
                const active = selectedSubject === subject;
                return (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => handleSelectSubject(subject)}
                    className={`min-h-11 shrink-0 cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition ${
                      active
                        ? "bg-[#2B1E16] text-white shadow-2xs"
                        : "border border-[#EAD5C8] bg-[#FFF8F4] text-[#2B1E16] hover:border-[#D96B43] hover:bg-[#FDF2EC]"
                    }`}
                  >
                    {subject}
                  </button>
                );
              })}
            </div>

            {subjectExamples.length > 1 && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-[#6E5347]">
                  Example:
                </span>
                {subjectExamples.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      loadTopicIntoWorkspace(preset, {
                        notes: "",
                        openWhiteboard: false,
                      })
                    }
                    className={`min-h-9 cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                      activeTopic.id === preset.id
                        ? "border-[#D96B43] bg-[#FDF2EC] text-[#C85B32]"
                        : "border-[#EAD5C8] bg-white text-[#5B4236] hover:bg-[#FFF8F4]"
                    }`}
                  >
                    {preset.title.split("(")[0].trim()}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Tab Toggle (<1024px) */}
      <div className="mx-auto max-w-7xl px-4 pt-4 lg:hidden">
        <div
          role="tablist"
          aria-label="Mobile workspace view switcher"
          className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#EAD5C8] bg-white p-1.5 shadow-2xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "whiteboard"}
            onClick={() => setMobileTab("whiteboard")}
            className={`min-h-12 cursor-pointer rounded-xl px-3 py-2 text-xs font-extrabold transition ${
              mobileTab === "whiteboard"
                ? "bg-[#D96B43] text-white shadow-2xs"
                : "text-[#5B4236] hover:bg-[#FFF8F4]"
            }`}
          >
            🎨 Whiteboard / Question
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "coach"}
            onClick={() => setMobileTab("coach")}
            className={`min-h-12 cursor-pointer rounded-xl px-3 py-2 text-xs font-extrabold transition ${
              mobileTab === "coach"
                ? "bg-[#D96B43] text-white shadow-2xs"
                : "text-[#5B4236] hover:bg-[#FFF8F4]"
            }`}
          >
            💬 Coach / Answer
          </button>
        </div>
      </div>

      {/* Main Two-Pane Study Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-5 pb-20 sm:px-6 lg:px-8 lg:pb-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          <div
            className={`min-w-0 lg:block lg:w-[55%] ${
              mobileTab === "whiteboard" ? "block" : "hidden"
            }`}
          >
            <WhiteboardPane
              activeTopic={activeTopic}
              userNotes={userNotes}
              whiteboardData={whiteboardData}
              isWhiteboardOpen={isWhiteboardOpen}
              onOpenWhiteboard={() => setIsWhiteboardOpen(true)}
              onSimilarQuestion={() => void callTopicTool("similar_question")}
              isLoadingTool={isLoadingTool}
              autoRevealed={Boolean(runState.autoRevealed)}
            />
          </div>

          <div
            className={`min-w-0 lg:block lg:w-[45%] ${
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
              onSubmitAnswer={() =>
                void callTutorAction({
                  action: "check_answer",
                  learnerMessage: draftMessage,
                  clearDraftOnSuccess: true,
                })
              }
              onExplainFullAnswer={() =>
                void callTutorAction({
                  action: "explain_full",
                  learnerMessage: "",
                })
              }
              onResetRun={() =>
                loadTopicIntoWorkspace(activeTopic, { openWhiteboard: false })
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1E16]/45 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#EAD5C8] bg-white p-5 shadow-2xl md:p-6"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#F3E2D8] pb-3">
              <div>
                <h2
                  id="add-topic-modal-title"
                  className="text-lg font-extrabold text-[#2B1E16]"
                >
                  + Add Topic &amp; Notes
                </h2>
                <p className="mt-0.5 text-xs text-[#6E5347]">
                  Enter any topic or paste your own notes to start with a ready
                  example question &amp; interactive Whiteboard.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !isCreatingTopic && setIsAddModalOpen(false)}
                className="min-h-10 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold text-[#6E5347] hover:bg-[#FFF8F4]"
              >
                Close
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="add-topic-subject"
                  className="block text-xs font-bold text-[#2B1E16]"
                >
                  Subject
                </label>
                <select
                  id="add-topic-subject"
                  value={newSubject}
                  onChange={(e) =>
                    setNewSubject(e.target.value as SubjectDomain)
                  }
                  className="mt-1 min-h-12 w-full rounded-2xl border border-[#EAD5C8] bg-[#FFF8F4] px-3 py-2 text-base font-semibold text-[#2B1E16] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20 sm:text-sm"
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
                  className="block text-xs font-bold text-[#2B1E16]"
                >
                  Topic Name
                </label>
                <input
                  id="add-topic-name"
                  type="text"
                  value={newTopicName}
                  onChange={(e) => setNewTopicName(e.target.value)}
                  placeholder={'e.g., "Binary Search", "Recursion", "Ohm\'s Law", "French Revolution"'}
                  className="mt-1 min-h-12 w-full rounded-2xl border border-[#EAD5C8] bg-[#FFF8F4] px-3.5 py-2 text-base text-[#2B1E16] placeholder:text-[#9A7F72] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20 sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="add-topic-notes"
                  className="block text-xs font-bold text-[#2B1E16]"
                >
                  Study Notes (Optional)
                </label>
                <textarea
                  id="add-topic-notes"
                  rows={4}
                  value={newTopicNotes}
                  onChange={(e) => setNewTopicNotes(e.target.value)}
                  placeholder="Paste your notes here (optional) — AI will use your notes to explain and quiz you"
                  className="mt-1 w-full rounded-2xl border border-[#EAD5C8] bg-[#FFF8F4] px-3.5 py-2.5 text-base text-[#2B1E16] placeholder:text-[#9A7F72] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20 sm:text-sm"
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

              <div className="flex flex-col-reverse gap-2 border-t border-[#F3E2D8] pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={isCreatingTopic}
                  onClick={() => setIsAddModalOpen(false)}
                  className="min-h-12 cursor-pointer rounded-xl border border-[#EAD5C8] bg-white px-4 py-2.5 text-xs font-bold text-[#5B4236] hover:bg-[#FFF8F4]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isCreatingTopic}
                  onClick={() => void handleCreateTopic()}
                  className="min-h-12 cursor-pointer rounded-xl bg-[#D96B43] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#C85B32] disabled:cursor-not-allowed disabled:opacity-60"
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
