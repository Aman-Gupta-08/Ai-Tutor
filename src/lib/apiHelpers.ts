import { CONCEPT_CARD } from "@/lib/conceptCard";
import type { ConceptCardData, ConceptCheckpoint } from "@/lib/types";

export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

export function jsonError(status: number, code: string, message: string): Response {
  return Response.json(
    {
      success: false,
      error: { code, message },
    },
    { status }
  );
}

export function isRateLimitError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const errObj = error as { status?: unknown; message?: unknown };
  if (errObj.status === 429) {
    return true;
  }
  const message = typeof errObj.message === "string" ? errObj.message : "";
  return /\b(429|rate\s*limit|quota|resource_exhausted)\b/i.test(message);
}

function parseCheckpoints(raw: unknown): ConceptCheckpoint[] | null {
  if (!Array.isArray(raw) || raw.length === 0) {
    return null;
  }

  const normalized: ConceptCheckpoint[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!item || typeof item !== "object") {
      return null;
    }
    const candidate = item as Record<string, unknown>;
    const title =
      typeof candidate.title === "string" ? candidate.title.trim() : "";
    const description =
      typeof candidate.description === "string"
        ? candidate.description.trim()
        : "";
    if (!title || !description) {
      return null;
    }
    const id =
      typeof candidate.id === "string" && candidate.id.trim()
        ? candidate.id.trim()
        : `checkpoint_${i + 1}`;
    normalized.push({ id, title, description });
  }
  return normalized;
}

/**
 * Parses and validates an incoming ConceptCardData payload.
 * Defaults to the locked Binary Search preset when omitted.
 */
export function parseConceptCard(raw: unknown): ConceptCardData | null {
  if (raw === undefined || raw === null) {
    return CONCEPT_CARD;
  }
  if (typeof raw !== "object") {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  const id = typeof candidate.id === "string" ? candidate.id.trim() : "";
  if (id === CONCEPT_CARD.id) {
    return CONCEPT_CARD;
  }

  const title =
    typeof candidate.title === "string" ? candidate.title.trim() : "";
  const practiceQuestion =
    typeof candidate.practiceQuestion === "string"
      ? candidate.practiceQuestion.trim()
      : "";
  const referenceSolution =
    typeof candidate.referenceSolution === "string"
      ? candidate.referenceSolution.trim()
      : "";

  const learningNotes = Array.isArray(candidate.learningNotes)
    ? candidate.learningNotes
        .filter((n): n is string => typeof n === "string")
        .map((n) => n.trim())
        .filter(Boolean)
    : [];

  const checkpoints = parseCheckpoints(candidate.checkpoints);

  if (
    !title ||
    learningNotes.length === 0 ||
    !practiceQuestion ||
    !checkpoints ||
    !referenceSolution
  ) {
    return null;
  }

  const subtitle =
    typeof candidate.subtitle === "string" && candidate.subtitle.trim()
      ? candidate.subtitle.trim()
      : "Explain the concept clearly using the study notes and checkpoints.";

  const starterPrompt =
    typeof candidate.starterPrompt === "string" && candidate.starterPrompt.trim()
      ? candidate.starterPrompt.trim()
      : undefined;

  return {
    id: id || "custom-topic",
    title,
    subtitle,
    learningNotes,
    practiceQuestion,
    checkpoints,
    referenceSolution,
    starterPrompt,
  };
}
