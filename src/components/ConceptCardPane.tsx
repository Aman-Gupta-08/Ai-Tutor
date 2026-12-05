"use client";

import { useEffect, useMemo, useState } from "react";
import { BinarySearchArrayVisualizer } from "@/components/BinarySearchArrayVisualizer";
import { PRESET_CONCEPT_CARDS } from "@/lib/conceptCard";
import type {
  ChatMessage,
  ConceptCardData,
  ConceptCheckpoint,
} from "@/lib/types";

interface ConceptCardPaneProps {
  conceptCard: ConceptCardData;
  isLocked: boolean;
  isCompleted: boolean;
  draftMessage: string;
  messages: readonly ChatMessage[];
  onSelectCard: (card: ConceptCardData) => void;
}

interface GenerateCardApiResponse {
  success: boolean;
  data?: { conceptCard: ConceptCardData };
  error?: { code?: string; message?: string };
}

const STOPWORDS = new Set([
  "that",
  "this",
  "with",
  "from",
  "when",
  "then",
  "each",
  "both",
  "into",
  "using",
  "what",
  "which",
  "where",
  "about",
  "after",
  "before",
  "explain",
  "show",
  "cover",
  "value",
]);

function CheckCircle2Icon({ checked }: { checked: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
        checked ? "scale-110 text-emerald-600" : "scale-100 text-slate-400"
      }`}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function matchesCheckpoint(
  checkpoint: ConceptCheckpoint,
  text: string,
  conceptCard: ConceptCardData
): boolean {
  const normalized = text.toLowerCase();
  if (!normalized.trim()) {
    return false;
  }

  if (conceptCard.id === "binary-search") {
    switch (checkpoint.id) {
      case "initial_bounds":
        return (
          /low\s*=?\s*0/.test(normalized) &&
          (/high\s*=?\s*8/.test(normalized) || /0\s*(to|-|\.\.)\s*8/.test(normalized))
        );
      case "mid_formula":
        return (
          /\bmid\b/.test(normalized) &&
          (/(low\s*\+\s*high)\s*\/\s*2/.test(normalized) ||
            /floor/.test(normalized) ||
            /mid\s*=?\s*4/.test(normalized))
        );
      case "boundary_updates":
        return (
          /low\s*=\s*(mid\s*\+\s*1|5)/.test(normalized) ||
          /high\s*=\s*(mid\s*-\s*1|5)/.test(normalized)
        );
      case "iteration_trace":
        return (
          (/\b4\b/.test(normalized) &&
            /\b6\b/.test(normalized) &&
            /\b5\b/.test(normalized)) ||
          (/\b23\b/.test(normalized) &&
            /\b38\b/.test(normalized) &&
            /\b31\b/.test(normalized))
        );
      case "final_outcome":
        return (
          /(index\s*(is|=|:|at)?\s*5|at\s*5\b)/.test(normalized) &&
          (/3\s*(middle|elements?|steps?|iterations?|checks?|inspections?)/.test(
            normalized
          ) ||
            /inspected\s*3/.test(normalized))
        );
    }
  }

  const keywords = `${checkpoint.title} ${checkpoint.description}`
    .toLowerCase()
    .replace(/[^a-z0-9_@]+/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 4 && !STOPWORDS.has(word));

  const uniqueKeywords = Array.from(new Set(keywords));
  if (uniqueKeywords.length === 0) {
    return false;
  }

  const hits = uniqueKeywords.filter((kw) => normalized.includes(kw)).length;
  return hits >= Math.min(2, uniqueKeywords.length);
}

function buildManualConceptCard(
  rawTitle: string,
  rawNotes: string,
  rawQuestion: string,
  rawReferenceSolution: string
): ConceptCardData {
  const notes = rawNotes
    .split(/\n+/)
    .map((line) => line.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter(Boolean);

  const normalizedNotes =
    notes.length > 0 ? notes.slice(0, 8) : [rawNotes.trim()];
  const title = rawTitle.trim() || "Custom Study Topic";
  const practiceQuestion = rawQuestion.trim();

  const checkpoints: ConceptCheckpoint[] = normalizedNotes
    .slice(0, 4)
    .map((note, idx) => ({
      id: `custom_cp_${idx + 1}`,
      title: `Key Point ${idx + 1}`,
      description: note,
    }));

  const referenceSolution =
    rawReferenceSolution.trim() ||
    [
      `Worked Reference (${title}):`,
      ...checkpoints.map((cp, idx) => `${idx + 1}. ${cp.description}`),
    ].join("\n");

  return {
    id: `custom-manual-${Date.now()}`,
    title,
    subtitle: "Custom study notes and practice problem.",
    learningNotes: normalizedNotes,
    practiceQuestion,
    checkpoints,
    referenceSolution,
    starterPrompt: `Explain your answer to: ${practiceQuestion}`,
  };
}

export function ConceptCardPane({
  conceptCard,
  isLocked,
  isCompleted,
  draftMessage,
  messages,
  onSelectCard,
}: ConceptCardPaneProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customNotes, setCustomNotes] = useState("");
  const [customQuestion, setCustomQuestion] = useState("");
  const [customSolution, setCustomSolution] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const [selectedArrayIndex, setSelectedArrayIndex] = useState<number | null>(
    null
  );
  const [showTraceSimulator, setShowTraceSimulator] = useState(false);
  const [traceStepIndex, setTraceStepIndex] = useState(0);

  // Lock simulator off whenever a fresh run begins or card changes
  useEffect(() => {
    if (!isCompleted) {
      setShowTraceSimulator(false);
      setTraceStepIndex(0);
    }
  }, [isCompleted, conceptCard.id]);

  const isCustomActive = !PRESET_CONCEPT_CARDS.some(
    (preset) => preset.id === conceptCard.id
  );

  const combinedLearnerText = useMemo(() => {
    const priorLearnerText = messages
      .filter((m) => m.role === "learner")
      .map((m) => m.content)
      .join(" ");
    return `${priorLearnerText} ${draftMessage}`.trim();
  }, [messages, draftMessage]);

  const checkpointMatches = useMemo(
    () =>
      conceptCard.checkpoints.map((cp) =>
        matchesCheckpoint(cp, combinedLearnerText, conceptCard)
      ),
    [conceptCard, combinedLearnerText]
  );

  const matchedCount = checkpointMatches.filter(Boolean).length;

  function openModal() {
    if (isLocked) {
      return;
    }
    setModalError(null);
    if (isCustomActive) {
      setCustomTitle(conceptCard.title);
      setCustomNotes(conceptCard.learningNotes.join("\n"));
      setCustomQuestion(conceptCard.practiceQuestion);
      setCustomSolution(conceptCard.referenceSolution);
    }
    setIsModalOpen(true);
  }

  async function handleAutoGenerate() {
    if (!customNotes.trim()) {
      setModalError("Please paste your study notes before auto-generating.");
      return;
    }

    setIsGenerating(true);
    setModalError(null);

    try {
      const response = await fetch("/api/generate-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: customTitle,
          notes: customNotes,
          practiceQuestion: customQuestion,
        }),
      });

      const payload = (await response.json()) as GenerateCardApiResponse;
      if (!response.ok || !payload.success || !payload.data?.conceptCard) {
        setModalError(
          payload.error?.message ||
            "Could not generate Concept Card from notes. You can still enter a Practice Question manually."
        );
        return;
      }

      onSelectCard(payload.data.conceptCard);
      setIsModalOpen(false);
    } catch {
      setModalError(
        "Network error reaching /api/generate-card. You can still enter a Practice Question and apply manually."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  function handleApplyManual() {
    if (!customNotes.trim()) {
      setModalError("Please paste your study notes.");
      return;
    }
    if (!customQuestion.trim()) {
      setModalError(
        "Please enter a practice question, or click 'Auto-Generate Practice Question from Notes'."
      );
      return;
    }

    const card = buildManualConceptCard(
      customTitle,
      customNotes,
      customQuestion,
      customSolution
    );
    onSelectCard(card);
    setIsModalOpen(false);
  }

  function handleTileSelect(index: number) {
    setSelectedArrayIndex((prev) => (prev === index ? null : index));
  }

  const activeIterationStep =
    showTraceSimulator &&
    isCompleted &&
    conceptCard.referenceIterations &&
    conceptCard.referenceIterations[traceStepIndex]
      ? conceptCard.referenceIterations[traceStepIndex]
      : null;

  return (
    <aside
      aria-label="Active Concept Card and Practice Problem"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-6"
    >
      {/* Topic Switcher & Paste Study Material Trigger */}
      <div className="mb-4 border-b border-slate-100 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Study Topic
          </span>
          {isLocked ? (
            <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
              Locked during active run
            </span>
          ) : (
            <span className="text-[11px] text-slate-500">
              Choose a preset or paste your own notes
            </span>
          )}
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {PRESET_CONCEPT_CARDS.map((preset) => {
            const active = preset.id === conceptCard.id;
            const shortLabel =
              preset.id === "binary-search"
                ? "Binary Search"
                : preset.id === "java-servlets-config-context"
                  ? "Java Servlets"
                  : "Hibernate @Version";
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isLocked}
                onClick={() => onSelectCard(preset)}
                className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 ${
                  active
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {shortLabel}
              </button>
            );
          })}

          <button
            type="button"
            disabled={isLocked}
            onClick={openModal}
            className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 ${
              isCustomActive
                ? "bg-indigo-600 text-white"
                : "border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
            }`}
          >
            {isCustomActive ? "Edit Custom Notes" : "+ Paste Notes / Custom"}
          </button>
        </div>
      </div>

      {/* Active Concept Card Header */}
      <div className="mb-4 border-b border-slate-100 pb-4">
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
          {isCustomActive ? "Custom Concept Card" : "Concept Card"}
        </span>
        <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
          {conceptCard.title}
        </h2>
        <p className="mt-1 text-sm text-slate-600">{conceptCard.subtitle}</p>
      </div>

      {/* Practice Problem + Interactive Array Sandbox */}
      <section aria-labelledby="practice-problem-heading" className="mb-6">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h3
            id="practice-problem-heading"
            className="text-xs font-semibold tracking-wider text-slate-500 uppercase"
          >
            Practice Question
          </h3>
          {conceptCard.target !== undefined && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                Target: {conceptCard.target}
              </span>
              {conceptCard.timeComplexity && (
                <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                  Time: {conceptCard.timeComplexity}
                </span>
              )}
              {conceptCard.spaceComplexity && (
                <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                  Space: {conceptCard.spaceComplexity}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Interactive Array Visualizer for Binary Search */}
        {conceptCard.array && conceptCard.array.length > 0 && (
          <div className="mb-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">
                Click any tile to inspect its index &amp; value
              </span>
              {conceptCard.referenceIterations && (
                <button
                  type="button"
                  disabled={!isCompleted}
                  onClick={() => setShowTraceSimulator((prev) => !prev)}
                  title={
                    isCompleted
                      ? "Toggle step-by-step pointer trace"
                      : "Unlocks after run completion so answers aren't spoiled"
                  }
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-55 ${
                    showTraceSimulator && isCompleted
                      ? "border-amber-300 bg-amber-50 text-amber-900"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {isCompleted
                    ? showTraceSimulator
                      ? "Hide Visual Pointer Trace"
                      : "Step-by-Step Visual Pointer Trace"
                    : "Visual Pointer Trace (Unlocks after run)"}
                </button>
              )}
            </div>

            <BinarySearchArrayVisualizer
              array={conceptCard.array}
              selectedIndex={selectedArrayIndex}
              onSelectIndex={handleTileSelect}
              activeStep={activeIterationStep}
              showTraceControls={showTraceSimulator && isCompleted}
              stepIndex={traceStepIndex}
              totalSteps={conceptCard.referenceIterations?.length ?? 0}
              onStepChange={setTraceStepIndex}
            />

            {conceptCard.formula && (
              <p className="rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700 ring-1 ring-slate-200">
                Formula: {conceptCard.formula}
              </p>
            )}
          </div>
        )}

        <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 text-sm leading-relaxed text-slate-800">
          {conceptCard.practiceQuestion}
        </div>
      </section>

      {/* Learning Notes */}
      <section aria-labelledby="learning-notes-heading" className="mb-6">
        <h3
          id="learning-notes-heading"
          className="mb-2.5 text-xs font-semibold tracking-wider text-slate-500 uppercase"
        >
          Learning Notes
        </h3>
        <ul className="space-y-2 text-sm leading-relaxed text-slate-700">
          {conceptCard.learningNotes.map((note, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500"
              />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Live Interactive Checkpoint Tracker */}
      <section aria-labelledby="checkpoints-heading">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h3
            id="checkpoints-heading"
            className="text-xs font-semibold tracking-wider text-slate-500 uppercase"
          >
            Live Checkpoint Self-Check
          </h3>
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
            {matchedCount} / {conceptCard.checkpoints.length} covered
          </span>
        </div>

        <ol className="space-y-2">
          {conceptCard.checkpoints.map((cp, idx) => {
            const isMatched = checkpointMatches[idx];
            return (
              <li
                key={cp.id}
                className={`rounded-xl border p-3 transition-all duration-300 ${
                  isMatched
                    ? "border-emerald-300 bg-emerald-50/70 shadow-2xs"
                    : "border-slate-200 bg-slate-50/70"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5">
                    <CheckCircle2Icon checked={isMatched} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <p
                        className={`text-sm font-semibold transition-colors ${
                          isMatched ? "text-emerald-950" : "text-slate-900"
                        }`}
                      >
                        {idx + 1}. {cp.title}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isMatched
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200/70 text-slate-600"
                        }`}
                      >
                        {isMatched ? "Detected in draft" : "Pending"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      {cp.description}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Edit / Paste Study Material Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="paste-notes-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3
                  id="paste-notes-modal-title"
                  className="text-lg font-bold text-slate-900"
                >
                  Custom Topic &amp; Study Material
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  Paste notes from any subject. Auto-generate a Concept Card
                  with Gemini, or supply your own practice question directly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="cursor-pointer rounded-lg px-2 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                Close
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="custom-topic-title"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Topic Title (optional)
                </label>
                <input
                  id="custom-topic-title"
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g., Java Spring Bean Scopes or TCP 3-Way Handshake"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-study-notes"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Study Notes *
                </label>
                <textarea
                  id="custom-study-notes"
                  rows={6}
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="Paste textbook paragraphs, lecture notes, bullet points, or API docs here..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-practice-question"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Practice Question (optional when using Auto-Generate)
                </label>
                <textarea
                  id="custom-practice-question"
                  rows={2}
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  placeholder="Leave blank to auto-generate a scenario question from your notes, or write your own..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-reference-solution"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Reference Solution (optional — used for manual mode)
                </label>
                <textarea
                  id="custom-reference-solution"
                  rows={2}
                  value={customSolution}
                  onChange={(e) => setCustomSolution(e.target.value)}
                  placeholder="Optional worked answer shown when clicking 'Show Solution'..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              {modalError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
                >
                  {modalError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={handleApplyManual}
                  className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Use Notes &amp; Question Directly
                </button>
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => void handleAutoGenerate()}
                  className="cursor-pointer rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isGenerating
                    ? "Generating Concept Card..."
                    : "Auto-Generate Practice Question from Notes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
