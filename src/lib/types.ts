export type UnderstandingLabel =
  | "Demonstrated Understanding"
  | "Developing"
  | "Getting Started";

export type TutorAction =
  | "complete"
  | "clarify"
  | "hint_1"
  | "hint_2"
  | "reveal_solution"
  | "redirect";

export type EvaluationStatus =
  | "correct"
  | "partial"
  | "incorrect"
  | "off_topic"
  | "injection";

export interface ChatMessage {
  id: string;
  role: "learner" | "tutor";
  content: string;
  actionBadge?: string;
}

export interface RunSummary {
  label: UnderstandingLabel;
  explanation: string;
  nextStep: string;
  workedSolutionRevealed: boolean;
}

export interface RunState {
  turnCount: number; // 0 to 3
  hintCount: number; // 0 to 2 (max 1 if clarificationUsed is true)
  clarificationUsed: boolean; // true only if Turn 1 used a neutral clarification
  isCompleted: boolean;
  messages: ChatMessage[];
  summary: RunSummary | null;
}

export interface GeminiTutorResponse {
  evaluation: EvaluationStatus;
  suggested_action: TutorAction;
  missing_checkpoints: string[];
  tutor_reply: string;
  summary_explanation: string;
  next_step_recommendation: string;
}

export interface ConceptCheckpoint {
  id: string;
  title: string;
  description: string;
}

export interface ReferenceIteration {
  iteration: 1 | 2 | 3;
  low: number;
  high: number;
  mid: number;
  value: number;
  decision: string;
}

export interface ConceptCardData {
  title: string;
  subtitle: string;
  formula: string;
  timeComplexity: string;
  spaceComplexity: string;
  learningNotes: readonly string[];
  array: readonly number[];
  target: number;
  checkpoints: readonly ConceptCheckpoint[];
  referenceIterations: readonly ReferenceIteration[];
  midSequence: readonly number[];
  finalIndex: number;
  middleElementsInspected: number;
}
