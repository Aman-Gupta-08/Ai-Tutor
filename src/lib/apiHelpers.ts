import { CONCEPT_CARD } from "@/lib/conceptCard";
import { SUBJECT_DOMAINS } from "@/lib/subjects";
import type {
  ConceptCardData,
  ConceptCheckpoint,
  SubjectDomain,
} from "@/lib/types";

export const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";
export const GROQ_CHAT_COMPLETIONS_URL =
  "https://api.groq.com/openai/v1/chat/completions";

export function jsonSuccess<T>(data: T, status = 200): Response {
  return Response.json(
    {
      success: true,
      data,
    },
    { status }
  );
}

export function jsonError(status: number, code: string, message: string): Response {
  return Response.json(
    {
      success: false,
      error: { code, message },
    },
    { status }
  );
}

export async function parseJsonBody<T>(
  request: Request
): Promise<{ ok: true; data: T } | { ok: false; response: Response }> {
  try {
    const raw: unknown = await request.json();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return {
        ok: false,
        response: jsonError(
          400,
          "INVALID_JSON_OBJECT",
          "Request body must be a JSON object."
        ),
      };
    }
    return { ok: true, data: raw as T };
  } catch {
    return {
      ok: false,
      response: jsonError(400, "INVALID_JSON", "Request body must be valid JSON."),
    };
  }
}

function stripJsonCodeFences(text: string): string {
  const trimmed = text.trim();
  const fenced = /^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i.exec(trimmed);
  return fenced ? fenced[1].trim() : trimmed;
}

export function parseStructuredJsonObject(
  rawText: string | undefined,
  emptyMessage: string
): Record<string, unknown> {
  if (!rawText || !rawText.trim()) {
    throw new Error(emptyMessage);
  }
  const cleaned = stripJsonCodeFences(rawText);
  const parsed: unknown = JSON.parse(cleaned);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Structured JSON response was not an object.");
  }
  return parsed as Record<string, unknown>;
}

export function requireGroqClient(
  unavailableCode: string,
  unavailableMessage: string,
  request?: Request
):
  | {
      ok: true;
      apiKey: string;
      model: string;
      credentialMode: "personal" | "server";
    }
  | { ok: false; response: Response } {
  const customHeaderKey = request?.headers.get("x-groq-api-key")?.trim();
  const serverKey = process.env.GROQ_API_KEY?.trim();
  const apiKey = customHeaderKey || serverKey;

  if (!apiKey) {
    return {
      ok: false,
      response: jsonError(503, unavailableCode, unavailableMessage),
    };
  }

  return {
    ok: true,
    apiKey,
    model: process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL,
    credentialMode: customHeaderKey ? "personal" : "server",
  };
}

interface GroqErrorShape {
  error?: { message?: string; type?: string; code?: string };
}

interface GroqChatResponseShape {
  choices?: Array<{
    message?: { content?: string | null };
  }>;
}

export async function callGroqChatCompletion(params: {
  apiKey: string;
  model: string;
  systemInstruction: string;
  userPrompt: string;
  jsonSchemaGuide?: string;
  expectJson?: boolean;
  temperature?: number;
  maxTokens?: number;
  reasoningEffort?: "low" | "medium" | "high";
  timeoutMs?: number;
}): Promise<string> {
  const expectJson = params.expectJson ?? true;
  const fullSystem = [
    params.systemInstruction.trim(),
    expectJson
      ? [
          "OUTPUT FORMAT REQUIREMENT: Respond ONLY with a single valid JSON object (no markdown fences, no prose outside JSON).",
          params.jsonSchemaGuide ? params.jsonSchemaGuide.trim() : "",
        ]
          .filter(Boolean)
          .join("\n\n")
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const bodyPayload: Record<string, unknown> = {
    model: params.model,
    messages: [
      { role: "system", content: fullSystem },
      { role: "user", content: params.userPrompt },
    ],
    temperature: params.temperature ?? 0.2,
    max_completion_tokens: params.maxTokens ?? 4096,
  };

  if (params.model.includes("gpt-oss")) {
    bodyPayload.reasoning_effort = params.reasoningEffort ?? "low";
  }

  if (expectJson) {
    bodyPayload.response_format = { type: "json_object" };
  }

  const response = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(bodyPayload),
    signal: AbortSignal.timeout(params.timeoutMs ?? 25000),
  });

  if (!response.ok) {
    let errorMessage = `GroqCloud API returned HTTP ${response.status}.`;
    try {
      const errorJson = (await response.json()) as GroqErrorShape;
      if (errorJson.error?.message) {
        errorMessage = errorJson.error.message;
      }
    } catch {
      // Fall back to HTTP status text if error body is non-JSON
    }
    const err = new Error(errorMessage) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  const data = (await response.json()) as GroqChatResponseShape;
  const content = data.choices?.[0]?.message?.content;
  if (!content || !content.trim()) {
    throw new Error("Empty completion returned from GroqCloud API.");
  }
  return content;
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
  return /\b(429|rate\s*limit|quota|tokens\s*per\s*minute)\b/i.test(message);
}

export function handleGroqRouteError(
  error: unknown,
  options: {
    routeLabel: string;
    rateLimitCode: string;
    rateLimitMessage: string;
    fallbackCode: string;
    fallbackMessage: string;
  }
): Response {
  console.error(`[${options.routeLabel}] GroqCloud request failed:`, error);

  if (isRateLimitError(error)) {
    return jsonError(429, options.rateLimitCode, options.rateLimitMessage);
  }

  if (error && typeof error === "object") {
    const status = (error as { status?: unknown }).status;
    if (status === 401 || status === 403) {
      return jsonError(
        401,
        options.fallbackCode,
        "Invalid or unauthorized GroqCloud API key. Check GROQ_API_KEY in .env.local or API Settings."
      );
    }
  }

  return jsonError(502, options.fallbackCode, options.fallbackMessage);
}

export function sanitizePromptTag(input: string, tagName: string): string {
  const pattern = new RegExp(`</?${tagName}>`, "gi");
  return input.replace(pattern, "");
}

export function parseStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function resolveSubjectDomain(
  rawSubject: unknown,
  fallback: SubjectDomain = "Custom Notes"
): SubjectDomain {
  if (
    typeof rawSubject === "string" &&
    SUBJECT_DOMAINS.includes(rawSubject as SubjectDomain)
  ) {
    return rawSubject as SubjectDomain;
  }
  return fallback;
}

export function parseCheckpoints(
  raw: unknown,
  options: { requireAllValid?: boolean } = {}
): ConceptCheckpoint[] | null {
  const { requireAllValid = false } = options;
  if (!Array.isArray(raw) || raw.length === 0) {
    return null;
  }

  const normalized: ConceptCheckpoint[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!item || typeof item !== "object") {
      if (requireAllValid) {
        return null;
      }
      continue;
    }

    const candidate = item as Record<string, unknown>;
    const description =
      typeof candidate.description === "string"
        ? candidate.description.trim()
        : "";
    if (!description) {
      if (requireAllValid) {
        return null;
      }
      continue;
    }

    const title =
      typeof candidate.title === "string" && candidate.title.trim()
        ? candidate.title.trim()
        : requireAllValid
          ? ""
          : `Checkpoint ${normalized.length + 1}`;
    if (!title) {
      return null;
    }

    const id =
      typeof candidate.id === "string" && candidate.id.trim()
        ? candidate.id.trim()
        : `checkpoint_${normalized.length + 1}`;
    normalized.push({ id, title, description });
  }

  return normalized.length > 0 ? normalized : null;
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

  const learningNotes = parseStringArray(candidate.learningNotes);
  const checkpoints = parseCheckpoints(candidate.checkpoints, {
    requireAllValid: true,
  });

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
