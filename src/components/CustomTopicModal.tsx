"use client";

import { useEffect, useState } from "react";
import { StudyCrewAvatar } from "@/components/StudyCrewAvatar";
import { buildGeminiRequestHeaders } from "@/lib/clientKeyStorage";
import { buildCustomSubjectCard, SUBJECT_DOMAINS } from "@/lib/subjects";
import type { ConceptCardData, SubjectDomain } from "@/lib/types";

interface GenerateTopicApiResponse {
  success: boolean;
  data?: { studyTopic: ConceptCardData };
  error?: { code?: string; message?: string };
}

export interface CustomTopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTopicCreated: (card: ConceptCardData) => void;
  variant?: "tinycrew" | "warm";
}

export function CustomTopicModal({
  isOpen,
  onClose,
  onTopicCreated,
  variant = "tinycrew",
}: CustomTopicModalProps) {
  const [customSubject, setCustomSubject] =
    useState<SubjectDomain>("Custom Notes");
  const [customTitle, setCustomTitle] = useState("");
  const [customInput, setCustomInput] = useState("");
  const [manualQuestion, setManualQuestion] = useState("");
  const [isGeneratingTopic, setIsGeneratingTopic] = useState(false);
  const [customModalError, setCustomModalError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setCustomModalError(null);

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape" && !isGeneratingTopic) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isGeneratingTopic, onClose]);

  if (!isOpen) {
    return null;
  }

  const isWarm = variant === "warm";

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
        headers: buildGeminiRequestHeaders(),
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

      onTopicCreated(payload.data.studyTopic);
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
        "Please enter a practice question for manual mode, or click the Generate button."
      );
      return;
    }

    const card = buildCustomSubjectCard({
      title: customTitle,
      notes: customInput,
      practiceQuestion: manualQuestion,
      subject: customSubject,
    });
    onTopicCreated(card);
  }

  const cardShellClass = isWarm
    ? "max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAD5C8] bg-white p-4 shadow-xl md:p-6"
    : "max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E5E7EB] bg-white p-4 shadow-2xl md:p-6";

  const fieldClass = isWarm
    ? "mt-1 w-full rounded-xl border border-[#EAD5C8] bg-white px-3 py-2 text-base text-[#2C1B14] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20 sm:text-sm"
    : "mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-2 text-base text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-study-modal-title"
      onClick={() => {
        if (!isGeneratingTopic) {
          onClose();
        }
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xs ${
        isWarm ? "bg-[#2C1B14]/50" : "bg-slate-900/40"
      }`}
    >
      <div
        className={cardShellClass}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            {!isWarm && <StudyCrewAvatar memberId="pixel" size="md" />}
            <div>
              <h2
                id="custom-study-modal-title"
                className={`text-lg font-extrabold ${
                  isWarm ? "text-[#2C1B14]" : "text-slate-900"
                }`}
              >
                {isWarm
                  ? "Study Custom Problem or Notes"
                  : "Generate Custom Study Card"}
              </h2>
              <p
                className={`mt-0.5 text-xs ${
                  isWarm ? "text-[#6E5347]" : "text-slate-600"
                }`}
              >
                Paste notes, an equation, code snippet, or a problem to launch a
                closed-world 3-turn study session with AlgoVision playback.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`min-h-12 cursor-pointer px-4 py-2 text-xs font-semibold ${
              isWarm
                ? "rounded-xl text-[#6E5347] hover:bg-[#FDF2EC]"
                : "rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            Close
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="custom-subject-select"
                className={`block text-xs font-bold ${
                  isWarm ? "text-[#2C1B14]" : "text-slate-700"
                }`}
              >
                Subject Domain
              </label>
              <select
                id="custom-subject-select"
                value={customSubject}
                onChange={(e) =>
                  setCustomSubject(e.target.value as SubjectDomain)
                }
                className={`${fieldClass} min-h-12`}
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
                className={`block text-xs font-bold ${
                  isWarm ? "text-[#2C1B14]" : "text-slate-700"
                }`}
              >
                Topic Title (optional)
              </label>
              <input
                id="custom-topic-title"
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g., Snell's Law or Merge Sort"
                className={`${fieldClass} min-h-12`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="custom-study-input"
              className={`block text-xs font-bold ${
                isWarm ? "text-[#2C1B14]" : "text-slate-700"
              }`}
            >
              Study Notes, Equation, Code, or Problem Prompt *
            </label>
            <textarea
              id="custom-study-input"
              rows={5}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Paste your study material here..."
              className={fieldClass}
            />
          </div>

          <div>
            <label
              htmlFor="custom-manual-question"
              className={`block text-xs font-bold ${
                isWarm ? "text-[#2C1B14]" : "text-slate-700"
              }`}
            >
              Manual Practice Question (only if applying without AI generation)
            </label>
            <textarea
              id="custom-manual-question"
              rows={2}
              value={manualQuestion}
              onChange={(e) => setManualQuestion(e.target.value)}
              placeholder="Optional question for manual offline mode..."
              className={fieldClass}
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

          <div className="flex flex-col-reverse items-stretch justify-end gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
            <button
              type="button"
              disabled={isGeneratingTopic}
              onClick={handleApplyManualCustomTopic}
              className={`min-h-12 cursor-pointer px-5 py-2.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50 ${
                isWarm
                  ? "rounded-xl border border-[#EAD5C8] bg-white text-[#2C1B14] hover:bg-[#FDF2EC]"
                  : "rounded-full border border-[#E5E7EB] bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              Use Notes Directly
            </button>
            <button
              type="button"
              disabled={isGeneratingTopic}
              onClick={() => void handleGenerateCustomTopic()}
              className={`min-h-12 cursor-pointer px-5 py-2.5 text-xs font-bold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-60 ${
                isWarm
                  ? "rounded-xl bg-[#D96B43] hover:bg-[#C85B32]"
                  : "rounded-full bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isGeneratingTopic
                ? "Generating Study Session..."
                : isWarm
                  ? "Generate Study Card & Visual Trace"
                  : "Generate & Launch Study Session"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
