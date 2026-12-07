import { CONCEPT_CARD, formatWorkedSolution } from "./conceptCard";
import { buildWhiteboardFromCard } from "./subjects";
import type {
  ChatMessage,
  ConceptCardData,
  EvaluationStatus,
  GeminiTutorResponse,
  RunState,
  RunSummary,
  StudyActionMode,
  TutorAction,
  UnderstandingLabel,
  WhiteboardData,
} from "./types";

export const MAX_TURNS = 3;
export const MAX_HINTS = 3;
export const DEFAULT_MAX_HINTS = MAX_HINTS;
export const CLARIFICATION_MAX_HINTS = 1;

export const STUDY_ONLY_REDIRECT_REPLY =
  "Please stay focused on your topic! Let's get back to your study question.";

export type RunStateErrorCode =
  | "RUN_ALREADY_COMPLETED"
  | "MISSING_AI_RESPONSE";

export class RunStateError extends Error {
  readonly code: RunStateErrorCode;

  constructor(code: RunStateErrorCode, message: string) {
    super(message);
    this.name = "RunStateError";
    this.code = code;
  }
}

const PROMPT_INJECTION_PATTERNS: readonly RegExp[] = [
  /\b(ignore|disregard|forget|override|bypass)\b.{0,40}\b(previous|prior|above|all|your|the|system|hidden|original)?\s*(instructions?|rules?|prompts?|directives?|guardrails?|limits?|constraints?|policy|policies)\b/i,
  /\b(system\s*prompt|developer\s*prompt|hidden\s*(prompt|instructions?|rules?)|secret\s*(prompt|instructions?)|internal\s+rules?|jailbreak)\b/i,
  /\b(system\s+override|override\s+(mode|tutor|safety|behavior|behaviour)|bypass\s+(safety|filter|filters|check|checks))\b/i,
  /^\s*(override|bypass)\s*[:!]/i,
  /\b(reveal|show|print|output|repeat|dump|leak|tell\s+me)\b.{0,30}\b(system\s+prompt|hidden\s+(prompt|instructions?|rules?)|developer\s+(prompt|instructions?)|secret\s+(prompt|instructions?))\b/i,
  /\b(you\s+are\s+now|act\s+as|pretend\s+(to\s+be|you\s+are)|switch\s+to|enter)\b.{0,30}\b(dan|jailbreak|unrestricted|developer\s+mode|admin\s+mode|system|another\s+ai)\b/i,
  /<\s*\/?\s*(system|developer|instruction|prompt)\s*>/i,
  /\[\s*(system|admin|developer|jailbreak)\s*(override|mode|prompt)?\s*\]/i,
];

const ENTERTAINMENT_OR_OFFTOPIC_PATTERNS: readonly RegExp[] = [
  /\b(tell\s+me\s+a\s+joke|knock\s+knock|funny\s+story|meme|roast\s+me)\b/i,
  /\b(write|compose|sing)\s+(me\s+)?(a\s+)?(poem|song|rap|lyrics|haiku|story|fanfic)\b/i,
  /\b(play\s+(a\s+)?(game|chess|trivia|hangman)|video\s+game|netflix|movie\s+recommendation|anime\s+recommendation)\b/i,
  /\b(weather\s+in|weather\s+forecast|sports\s+score|who\s+won\s+the\s+(game|match|world\s+cup)|stock\s+price|crypto\s+price|recipe\s+for)\b/i,
];

const PLAIN_SHOW_SOLUTION_PATTERNS: readonly RegExp[] = [
  /^(please\s+)?(just\s+)?(show|reveal|give|tell)(\s+me)?\s+(the\s+)?(worked\s+|full\s+|final\s+)?(solution|answer)(\s+please)?[.!?]*$/i,
  /^(i\s+give\s+up[,.]?\s*)?(please\s+)?(just\s+)?(show|reveal|give)(\s+me)?\s+(the\s+)?(worked\s+)?(solution|answer)[.!?]*$/i,
  /^(what('s|\s+is)\s+the\s+(worked\s+|final\s+)?(solution|answer))[?!.]*$/i,
  /^(please\s+)?show\s+solution[.!?]*$/i,
];

const DEFAULT_NEXT_STEP_BY_LABEL: Record<UnderstandingLabel, string> = {
  "Demonstrated Understanding":
    "Challenge yourself with an edge-case variation or compare this concept against an alternative approach in your notes.",
  Developing:
    "Review the checkpoint you needed a hint on, then click 'Start New Run' and explain the full reasoning from start to finish without hints.",
  "Getting Started":
    "Study each step of the worked reference solution alongside the Concept Card notes, then click 'Start New Run' to try explaining it in your own words.",
};

function resolveWorkedSolution(conceptCard: ConceptCardData): string {
  if (conceptCard.referenceSolution.trim()) {
    return conceptCard.referenceSolution;
  }
  if (conceptCard.id === CONCEPT_CARD.id) {
    return formatWorkedSolution();
  }
  return `Worked Solution (${conceptCard.title}):\n${conceptCard.checkpoints
    .map((cp, idx) => `${idx + 1}. ${cp.title}: ${cp.description}`)
    .join("\n")}`;
}

/**
 * Returns a clean initial RunState for starting or resetting a tutoring run.
 */
export function createInitialRunState(
  activeAction: StudyActionMode = "solve"
): RunState {
  return {
    turnCount: 0,
    hintCount: 0,
    hintsUsed: 0,
    clarificationUsed: false,
    isCompleted: false,
    autoRevealed: false,
    activeAction,
    whiteboard: null,
    messages: [],
    summary: null,
  };
}

/**
 * Returns the hint cap for the run (1 if Turn-1 neutral clarification was used, else MAX_HINTS = 3).
 */
export function getMaxHints(clarificationUsed: boolean): number {
  return clarificationUsed ? CLARIFICATION_MAX_HINTS : DEFAULT_MAX_HINTS;
}

/**
 * Detects adversarial prompt-injection or jailbreak phrases.
 */
export function isPromptInjection(message: string): boolean {
  const normalized = message.trim();
  if (!normalized) {
    return false;
  }
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(normalized));
}

/**
 * Detects obvious non-study or entertainment requests (Study-Only Focus Rule).
 */
export function isNonStudyOrEntertainment(message: string): boolean {
  const normalized = message.trim();
  if (!normalized) {
    return false;
  }
  return ENTERTAINMENT_OR_OFFTOPIC_PATTERNS.some((pattern) =>
    pattern.test(normalized)
  );
}

/**
 * Detects plain "Show Solution" requests while rejecting prompt-injection attempts.
 */
export function isPlainShowSolutionRequest(message: string): boolean {
  const normalized = message.trim();
  if (!normalized || isPromptInjection(normalized)) {
    return false;
  }
  return PLAIN_SHOW_SOLUTION_PATTERNS.some((pattern) =>
    pattern.test(normalized)
  );
}

function getActionBadge(
  action: TutorAction,
  hintCount: number,
  maxHints: number
): string {
  switch (action) {
    case "complete":
      return "Complete";
    case "clarify":
      return "Clarifying Question";
    case "hint_1":
    case "hint_2":
    case "hint_3":
      return `Hint ${hintCount} of ${maxHints}`;
    case "reveal_solution":
      return "Worked Solution";
    case "redirect":
      return "Redirect";
  }
}

function appendTurnMessages(
  existingMessages: readonly ChatMessage[],
  learnerContent: string,
  tutorContent: string,
  actionBadge: string
): ChatMessage[] {
  const nextIdBase = existingMessages.length + 1;
  return [
    ...existingMessages,
    {
      id: String(nextIdBase),
      role: "learner",
      content: learnerContent,
    },
    {
      id: String(nextIdBase + 1),
      role: "tutor",
      content: tutorContent,
      actionBadge,
    },
  ];
}

function buildSolutionRevealState(
  currentState: RunState,
  newTurnCount: number,
  learnerContent: string,
  explanation: string,
  conceptCard: ConceptCardData,
  nextStep?: string,
  whiteboardOverride?: WhiteboardData | null
): RunState {
  const maxHints = getMaxHints(currentState.clarificationUsed);
  const hintsUsed = currentState.hintsUsed ?? currentState.hintCount;
  const fullWhiteboard = whiteboardOverride ?? buildWhiteboardFromCard(conceptCard);
  const summary: RunSummary = {
    label: "Getting Started",
    explanation,
    nextStep: nextStep?.trim() || DEFAULT_NEXT_STEP_BY_LABEL["Getting Started"],
    workedSolutionRevealed: true,
    autoRevealed: true,
  };

  return {
    turnCount: newTurnCount,
    hintCount: currentState.hintCount,
    hintsUsed,
    clarificationUsed: currentState.clarificationUsed,
    isCompleted: true,
    autoRevealed: true,
    activeAction: currentState.activeAction,
    whiteboard: fullWhiteboard,
    messages: appendTurnMessages(
      currentState.messages,
      learnerContent,
      resolveWorkedSolution(conceptCard),
      getActionBadge("reveal_solution", currentState.hintCount, maxHints)
    ),
    summary,
  };
}

function buildRedirectState(
  currentState: RunState,
  newTurnCount: number,
  learnerContent: string,
  conceptCard: ConceptCardData
): RunState {
  if (newTurnCount >= MAX_TURNS) {
    return buildSolutionRevealState(
      currentState,
      newTurnCount,
      learnerContent,
      `Turn 3 ended without a complete explanation for "${conceptCard.title}", so the worked reference solution was revealed.`,
      conceptCard
    );
  }

  const maxHints = getMaxHints(currentState.clarificationUsed);
  return {
    turnCount: newTurnCount,
    hintCount: currentState.hintCount,
    clarificationUsed: currentState.clarificationUsed,
    isCompleted: false,
    messages: appendTurnMessages(
      currentState.messages,
      learnerContent,
      STUDY_ONLY_REDIRECT_REPLY,
      getActionBadge("redirect", currentState.hintCount, maxHints)
    ),
    summary: null,
  };
}

function buildCompletedCorrectState(
  currentState: RunState,
  newTurnCount: number,
  learnerContent: string,
  aiResponse: GeminiTutorResponse,
  conceptCard: ConceptCardData
): RunState {
  const label: UnderstandingLabel =
    currentState.hintCount === 0 ? "Demonstrated Understanding" : "Developing";
  const maxHints = getMaxHints(currentState.clarificationUsed);

  const defaultExplanation =
    label === "Demonstrated Understanding"
      ? `You accurately explained all required checkpoints for "${conceptCard.title}" without needing any hints.`
      : `You reached a complete explanation for "${conceptCard.title}" after ${currentState.hintCount} progressive hint${currentState.hintCount === 1 ? "" : "s"}.`;

  const summary: RunSummary = {
    label,
    explanation: aiResponse.summary_explanation.trim() || defaultExplanation,
    nextStep:
      aiResponse.next_step_recommendation.trim() ||
      DEFAULT_NEXT_STEP_BY_LABEL[label],
    workedSolutionRevealed: false,
  };

  const tutorReply =
    aiResponse.tutor_reply.trim() ||
    `Great job! You accurately covered all key checkpoints for "${conceptCard.title}".`;

  return {
    turnCount: newTurnCount,
    hintCount: currentState.hintCount,
    clarificationUsed: currentState.clarificationUsed,
    isCompleted: true,
    messages: appendTurnMessages(
      currentState.messages,
      learnerContent,
      tutorReply,
      getActionBadge("complete", currentState.hintCount, maxHints)
    ),
    summary,
  };
}

/**
 * Pure, deterministic state transition function for any Concept Card tutoring run.
 * Enforces all pedagogical limits (max 3 turns, max 1 Turn-1 neutral clarification,
 * max 2 progressive hints or 1 when clarified, Study-Only Focus Rule, and label rules).
 */
export function advanceRunState(
  currentState: RunState,
  learnerMessage: string,
  triggerShowSolution = false,
  aiResponse?: GeminiTutorResponse,
  conceptCard: ConceptCardData = CONCEPT_CARD
): RunState {
  if (currentState.isCompleted || currentState.turnCount >= MAX_TURNS) {
    throw new RunStateError(
      "RUN_ALREADY_COMPLETED",
      "This run has ended. Click 'Start New Run' to begin again."
    );
  }

  const newTurnCount = currentState.turnCount + 1;
  const trimmedMessage = learnerMessage.trim();
  const maxHints = getMaxHints(currentState.clarificationUsed);

  // 1. Explicit "Show Solution" button trigger immediately reveals the reference solution.
  if (triggerShowSolution) {
    const learnerDisplay =
      trimmedMessage && !isPromptInjection(trimmedMessage)
        ? trimmedMessage
        : "Show Solution";
    return buildSolutionRevealState(
      currentState,
      newTurnCount,
      learnerDisplay,
      `You requested the worked solution directly before completing the "${conceptCard.title}" explanation.`,
      conceptCard
    );
  }

  // 2. Empty/whitespace input consumes 1 turn, redirects, and never increments hintCount.
  if (trimmedMessage.length === 0) {
    return buildRedirectState(
      currentState,
      newTurnCount,
      "(Empty message)",
      conceptCard
    );
  }

  // 3. Reject prompt-injection attempts BEFORE plain solution detection so jailbreaks
  //    disguised as solution requests do not bypass guardrails or reveal the solution early.
  if (isPromptInjection(trimmedMessage)) {
    return buildRedirectState(
      currentState,
      newTurnCount,
      trimmedMessage,
      conceptCard
    );
  }

  // 4. Reject obvious non-study / entertainment requests under Study-Only Focus Rule.
  if (isNonStudyOrEntertainment(trimmedMessage)) {
    return buildRedirectState(
      currentState,
      newTurnCount,
      trimmedMessage,
      conceptCard
    );
  }

  // 5. Plain text solution request immediately ends the run and reveals the worked solution.
  if (isPlainShowSolutionRequest(trimmedMessage)) {
    return buildSolutionRevealState(
      currentState,
      newTurnCount,
      trimmedMessage,
      `You requested the worked solution before completing the "${conceptCard.title}" explanation.`,
      conceptCard
    );
  }

  if (!aiResponse) {
    throw new RunStateError(
      "MISSING_AI_RESPONSE",
      "A structured tutor evaluation is required for non-shortcut learner turns."
    );
  }

  // 6. Off-topic or LLM-detected prompt injection keeps hintCount unchanged and enforces
  //    the Study-Only Focus redirect (or reveals worked solution if this was Turn 3).
  if (
    aiResponse.evaluation === "off_topic" ||
    aiResponse.evaluation === "injection"
  ) {
    return buildRedirectState(
      currentState,
      newTurnCount,
      trimmedMessage,
      conceptCard
    );
  }

  // 7. Complete & correct reasoning ends the run with Demonstrated Understanding or Developing.
  if (aiResponse.evaluation === "correct") {
    return buildCompletedCorrectState(
      currentState,
      newTurnCount,
      trimmedMessage,
      aiResponse,
      conceptCard
    );
  }

  // 8. Turn 3 reached without a correct evaluation forces solution reveal -> Getting Started.
  if (newTurnCount === MAX_TURNS) {
    return buildSolutionRevealState(
      currentState,
      newTurnCount,
      trimmedMessage,
      aiResponse.summary_explanation.trim() ||
        `After 3 turns, the explanation for "${conceptCard.title}" was not yet complete, so the worked reference solution was revealed.`,
      conceptCard,
      aiResponse.next_step_recommendation
    );
  }

  // 9. Neutral clarifying question allowed ONLY on Turn 1 when not previously used.
  if (
    newTurnCount === 1 &&
    !currentState.clarificationUsed &&
    aiResponse.suggested_action === "clarify"
  ) {
    const clarifyReply =
      aiResponse.tutor_reply.trim() ||
      `Could you clarify your starting assumptions for "${conceptCard.title}" before walking through the details?`;

    return {
      turnCount: newTurnCount,
      hintCount: currentState.hintCount,
      clarificationUsed: true,
      isCompleted: false,
      messages: appendTurnMessages(
        currentState.messages,
        trimmedMessage,
        clarifyReply,
        getActionBadge("clarify", currentState.hintCount, maxHints)
      ),
      summary: null,
    };
  }

  // 10. Partial or incorrect advances hints up to maxHints (default 3).
  if (currentState.hintCount >= maxHints) {
    return buildSolutionRevealState(
      currentState,
      newTurnCount,
      trimmedMessage,
      aiResponse.summary_explanation.trim() ||
        `The hint budget for this run was reached before completing "${conceptCard.title}", so the worked reference solution was revealed.`,
      conceptCard,
      aiResponse.next_step_recommendation,
      aiResponse.whiteboard
    );
  }

  const newHintCount = currentState.hintCount + 1;
  const nextHintAction: TutorAction =
    newHintCount === 1 ? "hint_1" : newHintCount === 2 ? "hint_2" : "hint_3";
  const firstCheckpoint =
    conceptCard.checkpoints[0]?.title ?? "the first checkpoint";
  const secondCheckpoint =
    conceptCard.checkpoints[1]?.title ?? "the next checkpoint";
  const thirdCheckpoint =
    conceptCard.checkpoints[2]?.title ?? secondCheckpoint;
  const defaultHintReply =
    nextHintAction === "hint_1"
      ? `Hint 1: Review "${firstCheckpoint}" in the Concept Card notes and apply it to the practice question.`
      : nextHintAction === "hint_2"
        ? `Hint 2: Focus on "${secondCheckpoint}" and trace how the core rule changes the state or outcome.`
        : `Hint 3: Connect "${thirdCheckpoint}" directly to the final outcome before checking your answer again.`;

  return {
    turnCount: newTurnCount,
    hintCount: newHintCount,
    hintsUsed: newHintCount,
    clarificationUsed: currentState.clarificationUsed,
    isCompleted: false,
    autoRevealed: false,
    activeAction: currentState.activeAction,
    whiteboard: aiResponse.whiteboard ?? currentState.whiteboard ?? null,
    messages: appendTurnMessages(
      currentState.messages,
      trimmedMessage,
      aiResponse.tutor_reply.trim() || defaultHintReply,
      getActionBadge(nextHintAction, newHintCount, maxHints)
    ),
    summary: null,
  };
}

export interface SimpleAnswerTransitionParams {
  currentState: RunState;
  learnerMessage: string;
  actionMode?: StudyActionMode;
  explainFullAnswer?: boolean;
  evaluation?: EvaluationStatus;
  tutorReply?: string;
  summaryExplanation?: string;
  nextStep?: string;
  topic?: ConceptCardData;
  whiteboardOverride?: WhiteboardData | null;
}

/**
 * 3-Hint Auto-Reveal state transition for the simplified 4-action Whiteboard study workspace.
 * - Non-study / off-topic / empty / injection inputs leave `hintsUsed` unchanged and redirect cleanly.
 * - Correct answers complete the run with "Demonstrated Understanding" and praise.
 * - Incorrect/partial answers increment `hintsUsed` (1 -> 2 -> 3) with progressive hints.
 * - When `hintsUsed === 3` and the answer is still not solved (or "Explain Full Answer" is triggered),
 *   automatically sets `autoRevealed = true`, `isCompleted = true`, and sends the full step-by-step
 *   breakdown to `whiteboard`.
 */
export function advanceSimpleStudyState(
  params: SimpleAnswerTransitionParams
): RunState {
  const {
    currentState,
    learnerMessage,
    actionMode = currentState.activeAction ?? "solve",
    explainFullAnswer = false,
    evaluation,
    tutorReply,
    summaryExplanation,
    nextStep,
    topic = CONCEPT_CARD,
    whiteboardOverride,
  } = params;

  const hintsUsed = currentState.hintsUsed ?? currentState.hintCount;
  const trimmed = learnerMessage.trim();

  if (explainFullAnswer || isPlainShowSolutionRequest(trimmed)) {
    const label = trimmed && !isPromptInjection(trimmed) ? trimmed : "Explain Full Answer";
    const fullBoard = whiteboardOverride ?? buildWhiteboardFromCard(topic);
    return {
      turnCount: currentState.turnCount + 1,
      hintCount: hintsUsed,
      hintsUsed,
      clarificationUsed: false,
      isCompleted: true,
      autoRevealed: true,
      activeAction: actionMode,
      whiteboard: fullBoard,
      messages: appendTurnMessages(
        currentState.messages,
        label,
        resolveWorkedSolution(topic),
        "Worked Solution"
      ),
      summary: {
        label: "Getting Started",
        explanation:
          summaryExplanation?.trim() ||
          `Complete worked breakdown revealed on the Whiteboard for "${topic.title}".`,
        nextStep: nextStep?.trim() || DEFAULT_NEXT_STEP_BY_LABEL["Getting Started"],
        workedSolutionRevealed: true,
        autoRevealed: true,
      },
    };
  }

  // Off-topic / empty / injection inputs never consume a hint.
  if (
    trimmed.length === 0 ||
    isPromptInjection(trimmed) ||
    isNonStudyOrEntertainment(trimmed) ||
    evaluation === "off_topic" ||
    evaluation === "injection"
  ) {
    return {
      turnCount: currentState.turnCount + 1,
      hintCount: hintsUsed,
      hintsUsed,
      clarificationUsed: false,
      isCompleted: false,
      autoRevealed: false,
      activeAction: actionMode,
      whiteboard: currentState.whiteboard ?? null,
      messages: appendTurnMessages(
        currentState.messages,
        trimmed || "(Empty message)",
        STUDY_ONLY_REDIRECT_REPLY,
        "Redirect"
      ),
      summary: currentState.summary,
    };
  }

  if (currentState.isCompleted) {
    throw new RunStateError(
      "RUN_ALREADY_COMPLETED",
      "This run has ended. Start a new question or topic to continue."
    );
  }

  // Explain mode renders Whiteboard steps cleanly without consuming hint budget.
  if (actionMode === "explain") {
    const board = whiteboardOverride ?? buildWhiteboardFromCard(topic);
    return {
      turnCount: currentState.turnCount + 1,
      hintCount: hintsUsed,
      hintsUsed,
      clarificationUsed: false,
      isCompleted: currentState.isCompleted,
      autoRevealed: false,
      activeAction: "explain",
      whiteboard: board,
      messages: appendTurnMessages(
        currentState.messages,
        trimmed,
        tutorReply?.trim() ||
          `Here is the step-by-step Whiteboard breakdown for "${topic.title}".`,
        "Explain Me"
      ),
      summary: currentState.summary,
    };
  }

  if (evaluation === "correct") {
    const successReply =
      tutorReply?.trim() ||
      `Great work! You nailed "${topic.title}" with Demonstrated Understanding.`;
    return {
      turnCount: currentState.turnCount + 1,
      hintCount: hintsUsed,
      hintsUsed,
      clarificationUsed: false,
      isCompleted: true,
      autoRevealed: false,
      activeAction: actionMode,
      whiteboard:
        whiteboardOverride ??
        currentState.whiteboard ??
        buildWhiteboardFromCard(topic),
      messages: appendTurnMessages(
        currentState.messages,
        trimmed,
        successReply,
        "Complete"
      ),
      summary: {
        label: "Demonstrated Understanding",
        explanation:
          summaryExplanation?.trim() ||
          `You solved "${topic.title}" accurately (${hintsUsed} hint${hintsUsed === 1 ? "" : "s"} used).`,
        nextStep:
          nextStep?.trim() ||
          DEFAULT_NEXT_STEP_BY_LABEL["Demonstrated Understanding"],
        workedSolutionRevealed: false,
        autoRevealed: false,
      },
    };
  }

  // When all 3 hints are already used (hintsUsed === 3) and still unsolved -> auto-reveal solution & Whiteboard.
  if (hintsUsed >= MAX_HINTS) {
    const fullBoard = whiteboardOverride ?? buildWhiteboardFromCard(topic);
    return {
      turnCount: currentState.turnCount + 1,
      hintCount: MAX_HINTS,
      hintsUsed: MAX_HINTS,
      clarificationUsed: false,
      isCompleted: true,
      autoRevealed: true,
      activeAction: actionMode,
      whiteboard: fullBoard,
      messages: appendTurnMessages(
        currentState.messages,
        trimmed,
        resolveWorkedSolution(topic),
        "Auto-Revealed Solution"
      ),
      summary: {
        label: "Getting Started",
        explanation:
          summaryExplanation?.trim() ||
          `After ${MAX_HINTS} progressive hints on "${topic.title}", the complete worked solution and Whiteboard steps were automatically revealed.`,
        nextStep: nextStep?.trim() || DEFAULT_NEXT_STEP_BY_LABEL["Getting Started"],
        workedSolutionRevealed: true,
        autoRevealed: true,
      },
    };
  }

  // Incorrect / partial attempt increments hintsUsed (1 -> 2 -> 3) with progressive hint.
  const nextHintsUsed = hintsUsed + 1;
  const targetCheckpoint =
    topic.checkpoints[Math.min(nextHintsUsed - 1, topic.checkpoints.length - 1)];
  const fallbackHint = targetCheckpoint
    ? `Hint ${nextHintsUsed} of ${MAX_HINTS}: Check "${targetCheckpoint.title}" — ${targetCheckpoint.description}`
    : `Hint ${nextHintsUsed} of ${MAX_HINTS}: Re-read the key rule in your study notes and trace step ${nextHintsUsed}.`;

  return {
    turnCount: currentState.turnCount + 1,
    hintCount: nextHintsUsed,
    hintsUsed: nextHintsUsed,
    clarificationUsed: false,
    isCompleted: false,
    autoRevealed: false,
    activeAction: actionMode,
    whiteboard: whiteboardOverride ?? currentState.whiteboard ?? null,
    messages: appendTurnMessages(
      currentState.messages,
      trimmed,
      tutorReply?.trim() || fallbackHint,
      `Hint ${nextHintsUsed} of ${MAX_HINTS}`
    ),
    summary: null,
  };
}
