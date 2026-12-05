import type {
  ConceptCardData,
  ConceptCheckpoint,
  ReferenceIteration,
} from "./types";

export const BINARY_SEARCH_ARRAY: readonly number[] = [
  3, 8, 12, 17, 23, 31, 38, 42, 56,
];

export const BINARY_SEARCH_TARGET = 31;

export const BINARY_SEARCH_FORMULA = "mid = Math.floor((low + high) / 2)";

export const BINARY_SEARCH_TIME_COMPLEXITY = "O(log n)";

export const BINARY_SEARCH_SPACE_COMPLEXITY = "O(1)";

export const BINARY_SEARCH_LEARNING_NOTES: readonly string[] = [
  "Binary Search operates on a zero-indexed, strictly ascending (sorted with distinct elements) array.",
  "Initialize search bounds at low = 0 and high = array.length - 1 (8 for this 9-element array).",
  "On each iteration while low <= high, compute the middle index using mid = Math.floor((low + high) / 2).",
  "Compare array[mid] with the target: if array[mid] === target, the search succeeds at mid; if array[mid] < target, discard the left half by setting low = mid + 1; if array[mid] > target, discard the right half by setting high = mid - 1.",
  "Complexity: O(log n) time because the search interval halves each step, and O(1) auxiliary space using iterative low, high, and mid pointers.",
];

export const REQUIRED_CHECKPOINTS: readonly ConceptCheckpoint[] = [
  {
    id: "initial_bounds",
    title: "Initial Search Boundaries",
    description:
      "Set initial zero-indexed bounds low = 0 and high = 8 covering the ascending array.",
  },
  {
    id: "mid_formula",
    title: "Midpoint Calculation",
    description:
      "Compute mid = Math.floor((low + high) / 2) at each iteration rather than scanning linearly.",
  },
  {
    id: "boundary_updates",
    title: "Comparison & Boundary Updates",
    description:
      "Compare array[mid] against 31 and update low = mid + 1 when array[mid] < 31 or high = mid - 1 when array[mid] > 31.",
  },
  {
    id: "iteration_trace",
    title: "3-Iteration Trace (mid: 4, 6, 5)",
    description:
      "Trace all 3 steps: mid = 4 (23 < 31, low = 5), mid = 6 (38 > 31, high = 5), and mid = 5 (31 === 31).",
  },
  {
    id: "final_outcome",
    title: "Final Index & Middle Elements Inspected",
    description:
      "Conclude that target 31 is found at index 5 after inspecting 3 middle elements.",
  },
];

export const REFERENCE_ITERATIONS: readonly ReferenceIteration[] = [
  {
    iteration: 1,
    low: 0,
    high: 8,
    mid: 4,
    value: 23,
    decision: "31 is greater. Set low = 5",
  },
  {
    iteration: 2,
    low: 5,
    high: 8,
    mid: 6,
    value: 38,
    decision: "31 is smaller. Set high = 5",
  },
  {
    iteration: 3,
    low: 5,
    high: 5,
    mid: 5,
    value: 31,
    decision: "Target found at index 5",
  },
];

export const MID_SEQUENCE: readonly number[] = [4, 6, 5];

export const FINAL_INDEX = 5;

export const MIDDLE_ELEMENTS_INSPECTED = 3;

export const CONCEPT_CARD: ConceptCardData = {
  title: "Binary Search on a Sorted Array",
  subtitle:
    "Trace how Binary Search locates target 31 in a zero-indexed ascending array.",
  formula: BINARY_SEARCH_FORMULA,
  timeComplexity: BINARY_SEARCH_TIME_COMPLEXITY,
  spaceComplexity: BINARY_SEARCH_SPACE_COMPLEXITY,
  learningNotes: BINARY_SEARCH_LEARNING_NOTES,
  array: BINARY_SEARCH_ARRAY,
  target: BINARY_SEARCH_TARGET,
  checkpoints: REQUIRED_CHECKPOINTS,
  referenceIterations: REFERENCE_ITERATIONS,
  midSequence: MID_SEQUENCE,
  finalIndex: FINAL_INDEX,
  middleElementsInspected: MIDDLE_ELEMENTS_INSPECTED,
};

/**
 * Formats the locked 3-iteration Binary Search reference solution for display.
 */
export function formatWorkedSolution(): string {
  const rows = REFERENCE_ITERATIONS.map(
    (step) =>
      `Iteration ${step.iteration}: low = ${step.low}, high = ${step.high}, mid = ${step.mid}, array[${step.mid}] = ${step.value} -> ${step.decision}`
  );

  return [
    `Worked Solution (Array: [${BINARY_SEARCH_ARRAY.join(", ")}], Target: ${BINARY_SEARCH_TARGET}):`,
    ...rows,
    `Result: mid sequence ${MID_SEQUENCE.join(", ")}; target ${BINARY_SEARCH_TARGET} found at index ${FINAL_INDEX} after inspecting ${MIDDLE_ELEMENTS_INSPECTED} middle elements.`,
  ].join("\n");
}
