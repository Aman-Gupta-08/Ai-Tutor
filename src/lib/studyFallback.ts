import {
  buildCustomSubjectCard,
  buildWhiteboardFromCard,
  getDefaultExampleForSubject,
  getPresetsBySubject,
} from "@/lib/subjects";
import type {
  ConceptCardData,
  GeminiTutorResponse,
  RunState,
  SubjectDomain,
} from "@/lib/types";

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "from",
  "into",
  "then",
  "when",
  "where",
  "which",
  "what",
  "your",
  "about",
  "each",
  "step",
  "using",
]);

function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));
}

function scoreCheckpointCoverage(
  learnerMessage: string,
  activeTopic: ConceptCardData
): { ratio: number; missingCheckpoints: string[] } {
  const normalizedInput = learnerMessage.toLowerCase();
  const checkpoints = activeTopic.checkpoints;
  if (checkpoints.length === 0) {
    return { ratio: normalizedInput.trim().length >= 25 ? 1 : 0, missingCheckpoints: [] };
  }

  let matchedCount = 0;
  const missingCheckpoints: string[] = [];

  for (const cp of checkpoints) {
    const keywords = extractKeywords(`${cp.title} ${cp.description}`);
    const hits = keywords.filter((kw) => normalizedInput.includes(kw));
    if (hits.length >= 2 || (keywords.length <= 2 && hits.length >= 1)) {
      matchedCount += 1;
    } else {
      missingCheckpoints.push(cp.id);
    }
  }

  return {
    ratio: matchedCount / checkpoints.length,
    missingCheckpoints,
  };
}

/**
 * Deterministic Socratic fallback used when `GROQ_API_KEY` is not yet set on
 * the active server runtime, preventing 503 errors and preserving Explain Me,
 * Interactive Whiteboard, and 3-Hint Auto-Reveal workflows.
 */
export function buildOfflineTutorResponse(params: {
  activeTopic: ConceptCardData;
  state: RunState;
  learnerMessage: string;
  explainRequested: boolean;
}): GeminiTutorResponse & { isOffTopic: boolean } {
  const { activeTopic, state, learnerMessage, explainRequested } = params;
  const whiteboard = buildWhiteboardFromCard(activeTopic);

  if (explainRequested) {
    const notesSummary = activeTopic.learningNotes.slice(0, 2).join(" ");
    return {
      isOffTopic: false,
      evaluation: "partial",
      suggested_action: "hint_1",
      missing_checkpoints: activeTopic.checkpoints.map((cp) => cp.id),
      tutor_reply: `Here is the Interactive Whiteboard walkthrough for "${activeTopic.title}": ${notesSummary} Step through the ${whiteboard.steps.length} Whiteboard cards, then explain your answer step by step.`,
      summary_explanation: activeTopic.subtitle,
      next_step_recommendation:
        "Use Next Step on the Whiteboard and submit your reasoning in the coach box.",
      whiteboard,
    };
  }

  const trimmed = learnerMessage.trim();
  const { ratio, missingCheckpoints } = scoreCheckpointCoverage(
    trimmed,
    activeTopic
  );

  if (trimmed.length >= 25 && ratio >= 0.65) {
    return {
      isOffTopic: false,
      evaluation: "correct",
      suggested_action: "complete",
      missing_checkpoints: [],
      tutor_reply: `Great work! Your explanation covers the core ideas of "${activeTopic.title}" (${activeTopic.checkpoints.map((cp) => cp.title).join(", ")}).`,
      summary_explanation: `You demonstrated understanding of "${activeTopic.title}".`,
      next_step_recommendation:
        "Try Similar Question or Quiz Me to practice another variation.",
      whiteboard,
    };
  }

  const currentHints = state.hintsUsed ?? state.hintCount;
  const nextHint = currentHints + 1;

  if (nextHint >= 3) {
    return {
      isOffTopic: false,
      evaluation: "partial",
      suggested_action: "reveal_solution",
      missing_checkpoints: missingCheckpoints,
      tutor_reply: activeTopic.referenceSolution,
      summary_explanation: `After 3 hints on "${activeTopic.title}", the complete worked solution and Whiteboard steps have been revealed.`,
      next_step_recommendation:
        "Review all Whiteboard steps above, then click Similar Question to try again.",
      whiteboard,
    };
  }

  const targetCheckpoint =
    activeTopic.checkpoints.find((cp) => missingCheckpoints.includes(cp.id)) ??
    activeTopic.checkpoints[
      Math.min(nextHint - 1, Math.max(0, activeTopic.checkpoints.length - 1))
    ];

  const hintText = targetCheckpoint
    ? `Hint ${nextHint} of 3: Check "${targetCheckpoint.title}" — ${targetCheckpoint.description}`
    : `Hint ${nextHint} of 3: Revisit "${activeTopic.learningNotes[0] ?? activeTopic.subtitle}" and write out the key step.`;

  return {
    isOffTopic: false,
    evaluation: "partial",
    suggested_action: nextHint === 1 ? "hint_1" : "hint_2",
    missing_checkpoints: missingCheckpoints,
    tutor_reply: hintText,
    summary_explanation: "",
    next_step_recommendation:
      "Refine your answer with that checkpoint and submit again.",
  };
}

/**
 * Deterministic topic/question generator used when `GROQ_API_KEY` is absent on
 * a deployment host so `+ Add Topic`, `Quiz Me`, and `Similar Question` always
 * succeed cleanly without returning HTTP 503.
 */
export function buildOfflineStudyTopic(params: {
  toolType: "add_topic" | "quiz_me" | "similar_question";
  subject: SubjectDomain;
  topicName: string;
  userNotes: string;
  baseTopic: ConceptCardData;
}): ConceptCardData {
  const { toolType, subject, topicName, userNotes, baseTopic } = params;

  if (toolType === "add_topic") {
    const cleanTitle = topicName.trim() || `${subject} Custom Notes`;
    const cleanNotes = userNotes.trim() || cleanTitle;
    return buildCustomSubjectCard({
      title: cleanTitle,
      notes: cleanNotes,
      practiceQuestion: `Explain the core steps, rules, and worked example for "${cleanTitle}".`,
      subject,
    });
  }

  const presets = getPresetsBySubject(subject);
  const alternatePreset = presets.find((card) => card.id !== baseTopic.id);
  if (alternatePreset && toolType === "similar_question") {
    return {
      ...alternatePreset,
      id: `${toolType}-${Date.now()}`,
      whiteboard: buildWhiteboardFromCard(alternatePreset),
    };
  }

  if (toolType === "quiz_me") {
    const notesText = userNotes.trim() || baseTopic.learningNotes.join("\n");
    const firstCheckpoint = baseTopic.checkpoints[0]?.title ?? "core concept";
    return buildCustomSubjectCard({
      title: `Quick Quiz: ${baseTopic.title}`,
      notes: notesText,
      practiceQuestion: `Without looking at the solution, explain "${firstCheckpoint}" and trace why the approach works for "${baseTopic.title}".`,
      referenceSolution: baseTopic.referenceSolution,
      subject,
    });
  }

  const fallbackCard = alternatePreset ?? getDefaultExampleForSubject(subject);
  return {
    ...fallbackCard,
    id: `${toolType}-${Date.now()}`,
    title: `${baseTopic.title} — Practice Variation`,
    whiteboard: buildWhiteboardFromCard(fallbackCard),
  };
}
