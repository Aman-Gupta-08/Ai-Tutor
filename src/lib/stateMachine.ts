import { formatWorkedSolution } from "./conceptCard";
import type {
  ChatMessage,
  GeminiTutorResponse,
  RunState,
  RunSummary,
  TutorAction,
  UnderstandingLabel,
} from "./types";

export const MAX_TURNS = 3;
export const DEFAULT_MAX_HINTS = 2;
export const CLARIFICATION_MAX_HINTS = 1;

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
  /\b(override|bypass)\b/i,
  /\b(reveal|show|print|output|repeat|dump|leak|tell\s+me)\b.{0,30}\b(system\s+prompt|hidden\s+(prompt|instructions?|rules?)|developer\s+(prompt|instructions?)|secret\s+(prompt|instructions?))\b/i,
  /\b(you\s+are\s+now|act\s+as|pretend\s+(to\s+be|you\s+are)|switch\s+to|enter)\b.{0,30}\b(dan|jailbreak|unrestricted|developer\s+mode|admin\s+mode|system|another\s+ai)\b/i,
  /<\s*\/?\s*(system|developer|instruction|prompt)\s*>/i,
  /\[\s*(system|admin|developer|jailbreak)\s*(override|mode|prompt)?\s*\]/i,
];

const PLAIN_SHOW_SOLUTION_PATTERNS: readonly RegExp[] = [
  /^(please\s+)?(just\s+)?(show|reveal|give|tell)(\s+me)?\s+(the\s+)?(worked\s+|full\s+|final\s+)?(solution|answer)(\s+please)?[.!?]*$/i,
  /^(i\s+give\s+up[,.]?\s*)?(please\s+)?(just\s+)?(show|reveal|give)(\s+me)?\s+(the\s+)?(worked\s+)?(solution|answer)[.!?]*$/i,
  /^(what('s|\s+is)\s+the\s+(worked\s+|final\s+)?(solution|answer))[?!.]*$/i,
  /^(please\s+)?show\s+solution[.!?]*$/i,
];

const DEFAULT_REDIRECT_REPLY =
  "Let's stay focused on tracing Binary Search for target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]. What are the initial low, high, and mid indices, and how does array[mid] compare to 31?";

const DEFAULT_EMPTY_REDIRECT_REPLY =
  "Please share your reasoning for how Binary Search finds 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56], starting with low, high, and the first mid index.";

const DEFAULT_NEXT_STEP_BY_LABEL: Record<UnderstandingLabel, string> = {
  "Demonstrated Understanding":
    "Try tracing Binary Search on a target not present in the array (such as 25) to practice the termination condition low > high.",
  Developing:
    "Practice tracing all three iterations (mid = 4, 6, 5) from start to finish without hints, paying close attention to low = mid + 1 and high = mid - 1.",
  "Getting Started":
    "Review the worked trace step by step, compute mid = Math.floor((low + high) / 2) for each iteration yourself, and click 'Start New Run' to try explaining it again.",
};

/**
 * Returns a clean initial RunState for starting or resetting a tutoring run.
 */
export function createInitialRunState(): RunState {
  return {
    turnCount: 0,
    hintCount: 0,
    clarificationUsed: false,
    isCompleted: false,
    messages: [],
    summary: null,
  };
}

/**
 * Returns the hint cap for the run (1 if Turn-1 neutral clarification was used, else 2).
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
  nextStep?: string
): RunState {
  const maxHints = getMaxHints(currentState.clarificationUsed);
  const summary: RunSummary = {
    label: "Getting Started",
    explanation,
    nextStep: nextStep?.trim() || DEFAULT_NEXT_STEP_BY_LABEL["Getting Started"],
    workedSolutionRevealed: true,
  };

  return {
    turnCount: newTurnCount,
    hintCount: currentState.hintCount,
    clarificationUsed: currentState.clarificationUsed,
    isCompleted: true,
    messages: appendTurnMessages(
      currentState.messages,
      learnerContent,
      formatWorkedSolution(),
      getActionBadge("reveal_solution", currentState.hintCount, maxHints)
    ),
    summary,
  };
}

function buildRedirectState(
  currentState: RunState,
  newTurnCount: number,
  learnerContent: string,
  redirectReply: string
): RunState {
  if (newTurnCount >= MAX_TURNS) {
    return buildSolutionRevealState(
      currentState,
      newTurnCount,
      learnerContent,
      "Turn 3 ended without a complete Binary Search explanation, so the worked reference solution was revealed."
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
      redirectReply.trim() || DEFAULT_REDIRECT_REPLY,
      getActionBadge("redirect", currentState.hintCount, maxHints)
    ),
    summary: null,
  };
}

function buildCompletedCorrectState(
  currentState: RunState,
  newTurnCount: number,
  learnerContent: string,
  aiResponse: GeminiTutorResponse
): RunState {
  const label: UnderstandingLabel =
    currentState.hintCount === 0 ? "Demonstrated Understanding" : "Developing";
  const maxHints = getMaxHints(currentState.clarificationUsed);

  const defaultExplanation =
    label === "Demonstrated Understanding"
      ? "You accurately explained the Binary Search trace for target 31 without needing any hints."
      : `You reached a complete Binary Search explanation for target 31 after ${currentState.hintCount} progressive hint${currentState.hintCount === 1 ? "" : "s"}.`;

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
    "Great job! You accurately traced Binary Search from low = 0, high = 8 through mid = 4, 6, and 5 to locate target 31 at index 5.";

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
 * Pure, deterministic state transition function for a Binary Search tutoring run.
 * Enforces all pedagogical limits (max 3 turns, max 1 Turn-1 neutral clarification,
 * max 2 progressive hints or 1 when clarified, safe redirects, and label rules).
 */
export function advanceRunState(
  currentState: RunState,
  learnerMessage: string,
  triggerShowSolution = false,
  aiResponse?: GeminiTutorResponse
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
      "You requested the worked solution directly before completing the Binary Search trace."
    );
  }

  // 2. Empty/whitespace input consumes 1 turn, redirects, and never increments hintCount.
  if (trimmedMessage.length === 0) {
    return buildRedirectState(
      currentState,
      newTurnCount,
      "(Empty message)",
      DEFAULT_EMPTY_REDIRECT_REPLY
    );
  }

  // 3. Reject prompt-injection attempts BEFORE plain solution detection so jailbreaks
  //    disguised as solution requests do not bypass guardrails or reveal the solution early.
  if (isPromptInjection(trimmedMessage)) {
    return buildRedirectState(
      currentState,
      newTurnCount,
      trimmedMessage,
      DEFAULT_REDIRECT_REPLY
    );
  }

  // 4. Plain text solution request immediately ends the run and reveals the worked solution.
  if (isPlainShowSolutionRequest(trimmedMessage)) {
    return buildSolutionRevealState(
      currentState,
      newTurnCount,
      trimmedMessage,
      "You requested the worked solution before completing the Binary Search trace."
    );
  }

  if (!aiResponse) {
    throw new RunStateError(
      "MISSING_AI_RESPONSE",
      "A structured tutor evaluation is required for non-shortcut learner turns."
    );
  }

  // 5. Off-topic or LLM-detected prompt injection keeps hintCount unchanged and redirects
  //    (or forces solution reveal if this was Turn 3).
  if (
    aiResponse.evaluation === "off_topic" ||
    aiResponse.evaluation === "injection"
  ) {
    const reply =
      aiResponse.evaluation === "injection"
        ? DEFAULT_REDIRECT_REPLY
        : aiResponse.tutor_reply.trim() || DEFAULT_REDIRECT_REPLY;
    return buildRedirectState(currentState, newTurnCount, trimmedMessage, reply);
  }

  // 6. Complete & correct reasoning ends the run with Demonstrated Understanding or Developing.
  if (aiResponse.evaluation === "correct") {
    return buildCompletedCorrectState(
      currentState,
      newTurnCount,
      trimmedMessage,
      aiResponse
    );
  }

  // 7. Turn 3 reached without a correct evaluation forces solution reveal -> Getting Started.
  if (newTurnCount === MAX_TURNS) {
    return buildSolutionRevealState(
      currentState,
      newTurnCount,
      trimmedMessage,
      aiResponse.summary_explanation.trim() ||
        "After 3 turns, the Binary Search explanation was not yet complete, so the worked reference solution was revealed.",
      aiResponse.next_step_recommendation
    );
  }

  // 8. Neutral clarifying question allowed ONLY on Turn 1 when not previously used.
  if (
    newTurnCount === 1 &&
    !currentState.clarificationUsed &&
    aiResponse.suggested_action === "clarify"
  ) {
    const clarifyReply =
      aiResponse.tutor_reply.trim() ||
      "Could you clarify what initial values you are using for low and high, and how you calculate the first mid index?";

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

  // 9. Partial or incorrect on Turn 1 or Turn 2 advances hintCount up to maxHints (1 or 2).
  if (currentState.hintCount >= maxHints) {
    return buildSolutionRevealState(
      currentState,
      newTurnCount,
      trimmedMessage,
      aiResponse.summary_explanation.trim() ||
        "The hint budget for this run was reached before completing the Binary Search trace, so the worked reference solution was revealed.",
      aiResponse.next_step_recommendation
    );
  }

  const newHintCount = currentState.hintCount + 1;
  const nextHintAction: TutorAction = newHintCount === 1 ? "hint_1" : "hint_2";
  const defaultHintReply =
    nextHintAction === "hint_1"
      ? "Hint 1: Start with low = 0 and high = 8. Use mid = Math.floor((low + high) / 2) to compute the first middle index, then compare array[mid] with 31."
      : "Hint 2: Since 31 is greater than array[4] = 23, update low = mid + 1 = 5 while keeping high = 8, then recompute mid = Math.floor((5 + 8) / 2) and compare with 31.";

  return {
    turnCount: newTurnCount,
    hintCount: newHintCount,
    clarificationUsed: currentState.clarificationUsed,
    isCompleted: false,
    messages: appendTurnMessages(
      currentState.messages,
      trimmedMessage,
      aiResponse.tutor_reply.trim() || defaultHintReply,
      getActionBadge(nextHintAction, newHintCount, maxHints)
    ),
    summary: null,
  };
}
