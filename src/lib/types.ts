export type StudyActionMode = "explain" | "quiz" | "solve" | "similar";

export type WhiteboardMode =
  | "diagram"
  | "code_trace"
  | "formula"
  | "concept_map";

export interface WhiteboardStep {
  stepNumber: number;
  heading: string;
  visualBox: string;
  explanation: string;
}

export interface WhiteboardData {
  title: string;
  subject: string;
  mode: WhiteboardMode;
  steps: readonly WhiteboardStep[];
  finalTakeaway: string;
}

export type UnderstandingLabel =
  | "Demonstrated Understanding"
  | "Developing"
  | "Getting Started";

export type TutorAction =
  | "complete"
  | "clarify"
  | "hint_1"
  | "hint_2"
  | "hint_3"
  | "reveal_solution"
  | "redirect";

export type EvaluationStatus =
  | "correct"
  | "partial"
  | "incorrect"
  | "off_topic"
  | "injection";

export type SubjectDomain =
  | "DSA & Coding"
  | "Mathematics"
  | "Physics"
  | "Chemistry"
  | "Biology"
  | "History"
  | "Geography"
  | "Custom Notes";

export type VisualStepKind =
  | "array_pointers"
  | "equation"
  | "reaction"
  | "concept_node";

export interface VisualStepBadge {
  label: string;
  value: string;
}

export interface VisualStepHighlights {
  kind: VisualStepKind;
  // DSA pointer trace highlights
  low?: number;
  mid?: number;
  high?: number;
  inspectedValue?: number | string;
  // Math / Physics equation transformation highlights
  before?: string;
  after?: string;
  rule?: string;
  // Chemistry reaction step highlights
  reactants?: string;
  products?: string;
  conditions?: string;
  // Biology / History / Geography concept or timeline node highlights
  nodeLabel?: string;
  stageOrDate?: string;
  relation?: string;
  badges?: readonly VisualStepBadge[];
}

export interface VisualStep {
  stepNumber: number;
  title: string;
  description: string;
  highlights: VisualStepHighlights;
}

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
  autoRevealed?: boolean;
}

export interface RunState {
  turnCount: number; // 0 to 3
  hintCount: number; // 0 to 3
  hintsUsed?: number; // Slice 1 alias tracking 0..3 progressive hints
  clarificationUsed: boolean; // true only if Turn 1 used a neutral clarification
  isCompleted: boolean;
  autoRevealed?: boolean;
  activeAction?: StudyActionMode;
  whiteboard?: WhiteboardData | null;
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
  board_actions?: WhiteboardAction[];
  whiteboard?: WhiteboardData;
  similar_question?: string;
}

export type WhiteboardAnchor =
  | "top-left"
  | "top-center"
  | "center"
  | "bottom-left"
  | "bottom-center";

export type WhiteboardColor = "blue" | "red" | "green" | "charcoal";

export type WhiteboardAction =
  | { type: "clearTutorLayer" }
  | { type: "highlightRange"; from: number; to: number }
  | { type: "crossOutRange"; from: number; to: number }
  | { type: "pointToIndex"; index: number; label?: string }
  | { type: "circleIndex"; index: number; color: WhiteboardColor }
  | { type: "writeEquation"; text: string; anchor: WhiteboardAnchor }
  | {
      type: "writeNote";
      text: string;
      anchor: WhiteboardAnchor;
      color: WhiteboardColor;
    };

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
  id: string;
  subject?: SubjectDomain;
  title: string;
  subtitle: string;
  learningNotes: readonly string[];
  practiceQuestion: string;
  checkpoints: readonly ConceptCheckpoint[];
  referenceSolution: string;
  visualSteps?: readonly VisualStep[];
  whiteboard?: WhiteboardData;
  starterPrompt?: string;
  // Optional structured Binary Search metadata for array/table rendering
  formula?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  array?: readonly number[];
  target?: number;
  referenceIterations?: readonly ReferenceIteration[];
  midSequence?: readonly number[];
  finalIndex?: number;
  middleElementsInspected?: number;
}
