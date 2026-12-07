import {
  CONCEPT_CARD,
  REFERENCE_ITERATIONS,
} from "./conceptCard";
import type {
  ConceptCardData,
  ConceptCheckpoint,
  SubjectDomain,
  VisualStep,
  WhiteboardData,
  WhiteboardMode,
} from "./types";

export const SUBJECT_DOMAINS: readonly SubjectDomain[] = [
  "DSA & Coding",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
  "Geography",
  "Custom Notes",
];

export const BINARY_SEARCH_SUBJECT_CARD: ConceptCardData = {
  ...CONCEPT_CARD,
  subject: "DSA & Coding",
  visualSteps: REFERENCE_ITERATIONS.map((step) => ({
    stepNumber: step.iteration,
    title: `Iteration ${step.iteration}: Inspect mid = ${step.mid}`,
    description: `Check range [${step.low}..${step.high}], compute mid = Math.floor((${step.low} + ${step.high}) / 2) = ${step.mid}, read array[${step.mid}] = ${step.value}. ${step.decision}.`,
    highlights: {
      kind: "array_pointers",
      low: step.low,
      mid: step.mid,
      high: step.high,
      inspectedValue: step.value,
      badges: [
        { label: "low", value: String(step.low) },
        { label: "mid", value: String(step.mid) },
        { label: "high", value: String(step.high) },
        { label: "array[mid]", value: String(step.value) },
      ],
    },
  })),
  whiteboard: {
    title: "Binary Search Dry-Run on [3, 8, 12, 17, 23, 31, 38, 42, 56]",
    subject: "DSA & Coding",
    mode: "code_trace",
    steps: [
      {
        stepNumber: 1,
        heading: "Iteration 1 · Initial Window",
        visualBox:
          "low=0  high=8 -> mid = floor((0+8)/2) = 4\narray[4] = 23  |  31 > 23  =>  low = 5",
        explanation:
          "Start across indices 0..8. Since target 31 > 23, discard left half 0..4.",
      },
      {
        stepNumber: 2,
        heading: "Iteration 2 · Narrow Right Half",
        visualBox:
          "low=5  high=8 -> mid = floor((5+8)/2) = 6\narray[6] = 38  |  31 < 38  =>  high = 5",
        explanation:
          "Narrow window to 5..8. Since target 31 < 38, discard indices 6..8.",
      },
      {
        stepNumber: 3,
        heading: "Iteration 3 · Exact Match",
        visualBox:
          "low=5  high=5 -> mid = floor((5+5)/2) = 5\narray[5] = 31 === 31  =>  RETURN INDEX 5",
        explanation:
          "Found target 31 at index 5 in 3 middle comparisons instead of 6 linear scans.",
      },
    ],
    finalTakeaway:
      "Halving the search interval each step solves Binary Search in O(log n) time and O(1) extra space.",
  },
};

export const CODING_STACK_CARD: ConceptCardData = {
  id: "coding-balanced-brackets",
  subject: "DSA & Coding",
  title: "Balanced Parentheses with a Stack (Python / Java)",
  subtitle:
    "Trace LIFO stack push/pop matching for nested brackets in O(n) time.",
  learningNotes: [
    "A stack follows Last-In, First-Out (LIFO): push() adds to the top, pop() removes the most recent unmatched opening bracket.",
    "Push every opening bracket ('(', '{', '[') onto the stack as you scan the string left to right.",
    "When encountering a closing bracket (')', '}', ']'), verify the stack is non-empty and its top matches the corresponding opener; otherwise return false immediately.",
    "After scanning the full string, return true only if the stack is empty (zero unclosed openers remain).",
  ],
  practiceQuestion:
    "Trace the stack state character-by-character for the input string \"{[()]}\" in Python (list append/pop) or Java (Deque push/pop), and explain why \"([)]\" returns false.",
  checkpoints: [
    {
      id: "stack_push_openers",
      title: "Push Opening Brackets",
      description:
        "Push '{', '[', and '(' in order so the stack becomes ['{', '[', '('] before the first closer.",
    },
    {
      id: "stack_lifo_pop",
      title: "LIFO Pop & Match Verification",
      description:
        "Pop '(' for ')', '[' for ']', and '{' for '}' in reverse order, checking each popped opener matches.",
    },
    {
      id: "stack_final_empty",
      title: "Empty Stack Acceptance Check",
      description:
        "Confirm the stack is empty at the end of \"{[()]}\" so the result is true.",
    },
    {
      id: "stack_mismatch_case",
      title: "Cross-Nested Failure (\"([)]\")",
      description:
        "Explain that on ')', the top of the stack is '[' (not '('), causing an immediate mismatch -> false.",
    },
  ],
  referenceSolution: [
    "Worked Solution (Balanced Parentheses Stack Trace):",
    "1. Scan '{', '[', '(' -> push each onto stack: ['{', '[', '('].",
    "2. Read ')' -> top is '(' (matches) -> pop -> stack is ['{', '['].",
    "3. Read ']' -> top is '[' (matches) -> pop -> stack is ['{'].",
    "4. Read '}' -> top is '{' (matches) -> pop -> stack is [].",
    "5. End of string with empty stack -> returns true.",
    "6. Why \"([)]\" fails: after pushing '(' and '[', reading ')' sees '[' on top instead of '(', so it returns false.",
  ].join("\n"),
  visualSteps: [
    {
      stepNumber: 1,
      title: "Push Openers '{', '[', '('",
      description:
        "First three characters are openers, pushed onto the stack in order.",
      highlights: {
        kind: "concept_node",
        nodeLabel: "Stack: ['{', '[', '(']",
        stageOrDate: "Indices 0..2",
        relation: "Push 3 opening brackets (top = '(')",
      },
    },
    {
      stepNumber: 2,
      title: "Pop & Match ')', ']', '}'",
      description:
        "Each closing bracket matches and pops the current stack top in LIFO order.",
      highlights: {
        kind: "concept_node",
        nodeLabel: "Stack: [] (after 3 pops)",
        stageOrDate: "Indices 3..5",
        relation: "')'==top('('), ']'==top('['), '}'==top('{')",
      },
    },
    {
      stepNumber: 3,
      title: "Contrast Mismatch \"([)]\"",
      description:
        "Stack top is '[' when ')' arrives, failing the LIFO match check.",
      highlights: {
        kind: "concept_node",
        nodeLabel: "Mismatch -> return false",
        stageOrDate: "Index 2 (')')",
        relation: "Expected '(' on top, found '['",
      },
    },
  ],
  starterPrompt:
    "Trace the stack contents on \"{[()]}\" and explain why \"([)]\" fails.",
  whiteboard: {
    title: "Balanced Parentheses Stack Trace",
    subject: "DSA & Coding",
    mode: "code_trace",
    steps: [
      {
        stepNumber: 1,
        heading: "Push Openers Left-to-Right",
        visualBox: "Read '{', '[', '('  =>  Stack: [ '{', '[', '(' ] (top = '(')",
        explanation:
          "Push every opening bracket so the innermost unclosed opener stays on top.",
      },
      {
        stepNumber: 2,
        heading: "LIFO Pop & Verify",
        visualBox:
          "')' matches '(' -> pop\n']' matches '[' -> pop\n'}' matches '{' -> []",
        explanation:
          "Each closing bracket matches and pops the top item; empty stack confirms valid nesting.",
      },
      {
        stepNumber: 3,
        heading: "Mismatch Case: \"([)]\"",
        visualBox: "Stack: [ '(', '[' ]  |  Next char = ')' != top '['  =>  FALSE",
        explanation:
          "A mismatched stack top fails immediately in O(n) single pass.",
      },
    ],
    finalTakeaway:
      "A LIFO stack validates nested pairs in O(n) time and rejects cross-nested brackets as soon as a closer disagrees with top.",
  },
};

export const MATH_QUADRATIC_CARD: ConceptCardData = {
  id: "math-quadratic-factoring",
  subject: "Mathematics",
  title: "Quadratic Equations: Factoring & Discriminant",
  subtitle:
    "Solve 2x^2 - 7x + 3 = 0 step by step and verify root count via the discriminant.",
  learningNotes: [
    "Standard quadratic form is ax^2 + bx + c = 0 with a != 0.",
    "The discriminant D = b^2 - 4ac determines the nature of roots: D > 0 gives 2 distinct real roots, D = 0 gives 1 repeated real root, and D < 0 gives complex roots.",
    "To factor ax^2 + bx + c by splitting the middle term, find two integers whose product is a*c and whose sum is b.",
    "By the Zero Product Property, if (px + q)(rx + s) = 0, then px + q = 0 or rx + s = 0.",
  ],
  practiceQuestion:
    "Solve 2x^2 - 7x + 3 = 0 by splitting the middle term (or factoring), state the discriminant D = b^2 - 4ac to explain how many real roots exist, and list both solutions for x.",
  checkpoints: [
    {
      id: "discriminant_value",
      title: "Discriminant Evaluation",
      description:
        "Compute D = (-7)^2 - 4(2)(3) = 49 - 24 = 25 > 0, confirming two distinct real roots.",
    },
    {
      id: "split_middle_term",
      title: "Split Middle Term (a*c = 6, sum = -7)",
      description:
        "Rewrite -7x as -6x - x so 2x^2 - 6x - x + 3 = 0.",
    },
    {
      id: "factor_grouping",
      title: "Factor by Grouping",
      description:
        "Factor into 2x(x - 3) - 1(x - 3) = (2x - 1)(x - 3) = 0.",
    },
    {
      id: "zero_product_roots",
      title: "Zero Product Roots",
      description:
        "Set 2x - 1 = 0 and x - 3 = 0 to conclude x = 1/2 (0.5) and x = 3.",
    },
  ],
  referenceSolution: [
    "Worked Solution (2x^2 - 7x + 3 = 0):",
    "1. Discriminant: D = (-7)^2 - 4(2)(3) = 49 - 24 = 25 > 0 -> 2 distinct real roots.",
    "2. Product a*c = 2*3 = 6 and sum b = -7 -> pair (-6, -1).",
    "3. Rewrite & group: 2x^2 - 6x - x + 3 = 2x(x - 3) - 1(x - 3) = (2x - 1)(x - 3) = 0.",
    "4. Zero Product Property: x = 1/2 (0.5) or x = 3.",
  ].join("\n"),
  visualSteps: [
    {
      stepNumber: 1,
      title: "Check Discriminant",
      description: "Compute D = b^2 - 4ac with a = 2, b = -7, c = 3.",
      highlights: {
        kind: "equation",
        before: "D = b^2 - 4ac",
        after: "D = (-7)^2 - 4(2)(3) = 25 > 0",
        rule: "Two distinct real roots exist",
      },
    },
    {
      stepNumber: 2,
      title: "Split Middle Term & Group",
      description: "Find integers (-6, -1) with product 6 and sum -7.",
      highlights: {
        kind: "equation",
        before: "2x^2 - 7x + 3 = 0",
        after: "(2x - 1)(x - 3) = 0",
        rule: "Factor by grouping",
      },
    },
    {
      stepNumber: 3,
      title: "Apply Zero Product Property",
      description: "Solve each linear factor equal to zero.",
      highlights: {
        kind: "equation",
        before: "(2x - 1)(x - 3) = 0",
        after: "x = 1/2, x = 3",
        rule: "Zero Product Property",
      },
    },
  ],
  starterPrompt:
    "Compute the discriminant of 2x^2 - 7x + 3 = 0, factor the quadratic, and solve for x.",
  whiteboard: {
    title: "Factoring & Discriminant · 2x^2 - 7x + 3 = 0",
    subject: "Mathematics",
    mode: "formula",
    steps: [
      {
        stepNumber: 1,
        heading: "Check Root Count via Discriminant",
        visualBox: "a=2, b=-7, c=3\nD = b^2 - 4ac = (-7)^2 - 4(2)(3) = 49 - 24 = 25 > 0",
        explanation:
          "Because D = 25 > 0, the quadratic has 2 distinct rational real roots.",
      },
      {
        stepNumber: 2,
        heading: "Split Middle Term & Factor",
        visualBox: "a*c = 6, b = -7 -> (-6, -1)\n2x^2 - 6x - x + 3 = (2x - 1)(x - 3) = 0",
        explanation:
          "Group pairs with common factors 2x and -1 to reveal shared factor (x - 3).",
      },
      {
        stepNumber: 3,
        heading: "Zero Product Property",
        visualBox: "2x - 1 = 0 => x = 1/2\nx - 3 = 0  => x = 3",
        explanation:
          "If a product equals zero, at least one factor equals zero.",
      },
    ],
    finalTakeaway:
      "Always inspect D = b^2 - 4ac first, then split bx using factors of a*c to solve cleanly.",
  },
};

export const PHYSICS_NEWTON_CARD: ConceptCardData = {
  id: "physics-newtons-second-law",
  subject: "Physics",
  title: "Newton's Second Law & Net Force",
  subtitle:
    "Determine net horizontal force, acceleration, and final velocity from a free-body balance.",
  learningNotes: [
    "Net force (F_net) is the vector sum of all forces acting along an axis: F_net = F_applied - F_friction (when friction opposes motion).",
    "Newton's Second Law states F_net = m * a, so acceleration a = F_net / m (in m/s^2 when F is in Newtons and m is in kg).",
    "Under constant acceleration starting from rest (v_0 = 0), velocity after time t is v = v_0 + a * t.",
  ],
  practiceQuestion:
    "A 5 kg box initially at rest on a flat floor is pushed horizontally with 30 N while kinetic friction opposes the motion with 10 N. Find the net force, the acceleration of the box, and its speed after 4 seconds.",
  checkpoints: [
    {
      id: "net_force",
      title: "Net Horizontal Force",
      description:
        "Subtract opposing friction from the applied force: F_net = 30 N - 10 N = 20 N.",
    },
    {
      id: "acceleration_calc",
      title: "Acceleration via F_net = m * a",
      description:
        "Divide net force by mass: a = 20 N / 5 kg = 4 m/s^2.",
    },
    {
      id: "velocity_after_time",
      title: "Speed After 4 Seconds",
      description:
        "Apply v = v_0 + a*t = 0 + (4 m/s^2)(4 s) = 16 m/s.",
    },
  ],
  referenceSolution: [
    "Worked Solution (Newton's Second Law):",
    "1. Net force: F_net = F_applied - F_friction = 30 N - 10 N = 20 N.",
    "2. Acceleration: a = F_net / m = 20 N / 5 kg = 4 m/s^2.",
    "3. Speed after 4 s: v = v_0 + a*t = 0 + 4 * 4 = 16 m/s.",
  ].join("\n"),
  visualSteps: [
    {
      stepNumber: 1,
      title: "Resolve Net Force",
      description: "Combine applied push and opposing friction along x-axis.",
      highlights: {
        kind: "equation",
        before: "F_net = F_applied - F_friction",
        after: "F_net = 30 N - 10 N = 20 N",
        rule: "Vector sum of horizontal forces",
      },
    },
    {
      stepNumber: 2,
      title: "Compute Acceleration",
      description: "Apply Newton's Second Law F_net = m * a.",
      highlights: {
        kind: "equation",
        before: "a = F_net / m",
        after: "a = 20 N / 5 kg = 4 m/s^2",
        rule: "Newton's Second Law",
      },
    },
    {
      stepNumber: 3,
      title: "Calculate Final Speed",
      description: "Use constant-acceleration kinematics from rest.",
      highlights: {
        kind: "equation",
        before: "v = v_0 + a*t",
        after: "v = 0 + 4 * 4 = 16 m/s",
        rule: "Constant acceleration over t = 4 s",
      },
    },
  ],
  starterPrompt:
    "Find F_net, acceleration a, and the box's speed after 4 seconds.",
  whiteboard: {
    title: "Free-Body Force Balance & Kinematics (5 kg Box)",
    subject: "Physics",
    mode: "formula",
    steps: [
      {
        stepNumber: 1,
        heading: "Resolve Net Horizontal Force",
        visualBox: "<-- 10 N (friction)   [ 5 kg ]   30 N (push) -->\nF_net = 30 N - 10 N = 20 N",
        explanation:
          "Subtract opposing kinetic friction before applying Newton's Second Law.",
      },
      {
        stepNumber: 2,
        heading: "Solve Acceleration",
        visualBox: "F_net = m * a  =>  a = 20 N / 5 kg = 4 m/s^2",
        explanation:
          "Acceleration is proportional to net force and inversely proportional to mass.",
      },
      {
        stepNumber: 3,
        heading: "Velocity After t = 4 s",
        visualBox: "v = v_0 + a * t = 0 + (4 m/s^2)(4 s) = 16 m/s",
        explanation:
          "With constant acceleration from rest, speed grows linearly by 4 m/s every second.",
      },
    ],
    finalTakeaway:
      "Always compute vector net force F_net first; never plug a single applied force straight into F = m*a when friction acts.",
  },
};

export const CHEMISTRY_STOICHIOMETRY_CARD: ConceptCardData = {
  id: "chemistry-limiting-reactant",
  subject: "Chemistry",
  title: "Stoichiometry & Limiting Reactant (H2 + O2)",
  subtitle:
    "Balance a reaction and identify the limiting reactant and theoretical product yield.",
  learningNotes: [
    "A balanced chemical equation conserves atoms on both sides: 2 H2(g) + O2(g) -> 2 H2O(l).",
    "Molar coefficients represent reacting mole ratios: 2 moles of H2 are required for every 1 mole of O2 to form 2 moles of H2O.",
    "The limiting reactant is the reactant completely consumed first, capping the maximum moles of product formed.",
    "Any leftover quantity of the non-limiting reactant is the excess reactant.",
  ],
  practiceQuestion:
    "Given 6 moles of H2 and 2 moles of O2 reacting via 2 H2 + O2 -> 2 H2O, determine which reactant is limiting, how many moles of H2O are produced, and how many moles of excess reactant remain.",
  checkpoints: [
    {
      id: "mole_ratio_check",
      title: "2:1 Stoichiometric Ratio",
      description:
        "Recognize that 2 moles of H2 react per 1 mole of O2 (so 2 moles of O2 require 4 moles of H2).",
    },
    {
      id: "limiting_reactant",
      title: "Identify Limiting Reactant (O2)",
      description:
        "Show O2 is limiting because 6 moles of H2 would need 3 moles of O2, but only 2 moles of O2 are available.",
    },
    {
      id: "product_yield",
      title: "Theoretical H2O Yield",
      description:
        "Calculate 2 mol O2 * (2 mol H2O / 1 mol O2) = 4 moles of H2O produced.",
    },
    {
      id: "excess_remaining",
      title: "Excess Reactant Remaining",
      description:
        "Show 4 moles of H2 are consumed, leaving 6 - 4 = 2 moles of H2 in excess.",
    },
  ],
  referenceSolution: [
    "Worked Solution (Limiting Reactant in 2 H2 + O2 -> 2 H2O):",
    "1. Required ratio is 2 mol H2 : 1 mol O2. For 2 mol O2, we need 4 mol H2 (we have 6 mol H2, so H2 is in excess).",
    "2. Limiting reactant: O2 (completely consumed first).",
    "3. H2O produced: 2 mol O2 * (2 mol H2O / 1 mol O2) = 4 moles of H2O.",
    "4. Excess H2 remaining: 6 mol - 4 mol = 2 moles of H2 left over.",
  ].join("\n"),
  visualSteps: [
    {
      stepNumber: 1,
      title: "Check Balanced Mole Ratio",
      description: "Compare available moles against the 2:1 H2-to-O2 ratio.",
      highlights: {
        kind: "reaction",
        reactants: "6 mol H2 + 2 mol O2",
        products: "2 H2 + O2 -> 2 H2O",
        conditions: "Ratio requires 2 mol H2 per 1 mol O2",
      },
    },
    {
      stepNumber: 2,
      title: "Identify Limiting Reactant",
      description: "2 mol O2 consumes 4 mol H2; O2 runs out first.",
      highlights: {
        kind: "reaction",
        reactants: "2 mol O2 (limiting) + 4 mol H2 used",
        products: "4 mol H2O formed",
        conditions: "O2 reaches 0 mol",
      },
    },
    {
      stepNumber: 3,
      title: "Compute Remaining Excess",
      description: "Subtract consumed H2 from initial 6 mol H2.",
      highlights: {
        kind: "reaction",
        reactants: "6 mol H2 - 4 mol H2 = 2 mol H2 excess",
        products: "4 mol H2O total",
        conditions: "Mass & atoms conserved",
      },
    },
  ],
  starterPrompt:
    "Identify the limiting reactant, moles of H2O formed, and moles of excess reactant left over.",
  whiteboard: {
    title: "Limiting Reactant Ratio · 2 H2 + O2 -> 2 H2O",
    subject: "Chemistry",
    mode: "diagram",
    steps: [
      {
        stepNumber: 1,
        heading: "Read Balanced Mole Ratio",
        visualBox: "Equation: [ 2 mol H2 ] + [ 1 mol O2 ]  ==>  [ 2 mol H2O ]\nGiven:    6 mol H2   +   2 mol O2",
        explanation:
          "Every 1 mole of O2 requires exactly 2 moles of H2 to react.",
      },
      {
        stepNumber: 2,
        heading: "Find Limiting Reactant",
        visualBox: "2 mol O2 needs 4 mol H2 (we have 6 mol H2)\n=> O2 runs out first (Limiting) | H2 is Excess",
        explanation:
          "Comparing needed vs available moles reveals O2 caps the reaction.",
      },
      {
        stepNumber: 3,
        heading: "Yield & Excess Leftover",
        visualBox: "H2O made = 2 mol O2 * (2/1) = 4 mol H2O\nH2 left  = 6 mol - 4 mol = 2 mol H2",
        explanation:
          "Use the limiting reactant to compute theoretical yield and subtract consumed H2.",
      },
    ],
    finalTakeaway:
      "Theoretical yield always comes from the limiting reactant, never the reactant present in excess.",
  },
};

export const BIOLOGY_RESPIRATION_CARD: ConceptCardData = {
  id: "biology-cellular-respiration",
  subject: "Biology",
  title: "Aerobic Cellular Respiration",
  subtitle:
    "Trace glucose breakdown across Glycolysis, Krebs Cycle, and Oxidative Phosphorylation.",
  learningNotes: [
    "Glycolysis occurs in the cytoplasm, splitting 1 glucose (6C) into 2 pyruvate (3C) molecules with a net yield of 2 ATP and 2 NADH (no oxygen required).",
    "In the mitochondrial matrix, pyruvate converts to Acetyl-CoA and enters the Krebs (Citric Acid) Cycle, releasing CO2 and generating NADH, FADH2, and 2 ATP.",
    "In the inner mitochondrial membrane, the Electron Transport Chain (ETC) uses electrons from NADH and FADH2 to pump H+ ions, driving ATP synthase (~26-34 ATP).",
    "Oxygen (O2) serves as the final electron acceptor at the end of the ETC, combining with electrons and H+ to form H2O.",
  ],
  practiceQuestion:
    "Trace the three main stages of aerobic cellular respiration (location and key outputs of each), and explain why removing oxygen halts the Electron Transport Chain and drastically reduces ATP production.",
  checkpoints: [
    {
      id: "glycolysis_stage",
      title: "Glycolysis (Cytoplasm)",
      description:
        "State that Glycolysis takes place in the cytoplasm, converting glucose to 2 pyruvate with net 2 ATP and 2 NADH.",
    },
    {
      id: "krebs_stage",
      title: "Krebs Cycle (Mitochondrial Matrix)",
      description:
        "Explain that the Krebs Cycle in the mitochondrial matrix releases CO2 and loads electron carriers NADH and FADH2 (plus 2 ATP).",
    },
    {
      id: "etc_stage",
      title: "Electron Transport Chain & ATP Synthase",
      description:
        "Show that NADH/FADH2 power the proton gradient in the inner mitochondrial membrane to generate most ATP.",
    },
    {
      id: "oxygen_acceptor",
      title: "Oxygen as Final Electron Acceptor",
      description:
        "Explain that without O2 as final electron acceptor, the ETC backs up, stops NADH/FADH2 oxidation, and cells drop to ~2 ATP via glycolysis/fermentation.",
    },
  ],
  referenceSolution: [
    "Worked Solution (Aerobic Cellular Respiration):",
    "1. Glycolysis (cytoplasm): glucose -> 2 pyruvate + 2 net ATP + 2 NADH.",
    "2. Krebs Cycle (mitochondrial matrix): oxidizes Acetyl-CoA -> releases CO2 + generates NADH, FADH2, and 2 ATP.",
    "3. Oxidative Phosphorylation / ETC (inner mitochondrial membrane): NADH & FADH2 donate electrons to establish an H+ gradient driving ATP synthase (~26-34 ATP).",
    "4. Role of O2: O2 is the final electron acceptor forming H2O. Without O2, the ETC stalls, electron carriers cannot recycle, and ATP output falls to 2 ATP from glycolysis alone.",
  ].join("\n"),
  visualSteps: [
    {
      stepNumber: 1,
      title: "Glycolysis",
      description: "Glucose splits into 2 pyruvate in the cytoplasm.",
      highlights: {
        kind: "concept_node",
        nodeLabel: "Glucose -> 2 Pyruvate",
        stageOrDate: "Cytoplasm",
        relation: "Net 2 ATP + 2 NADH (anaerobic)",
      },
    },
    {
      stepNumber: 2,
      title: "Krebs Cycle",
      description: "Acetyl-CoA is oxidized in the mitochondrial matrix.",
      highlights: {
        kind: "concept_node",
        nodeLabel: "CO2 + NADH + FADH2",
        stageOrDate: "Mitochondrial Matrix",
        relation: "2 ATP + high-energy electron carriers",
      },
    },
    {
      stepNumber: 3,
      title: "ETC & Oxygen Acceptor",
      description: "O2 accepts electrons at the end of the chain to keep ATP synthase running.",
      highlights: {
        kind: "concept_node",
        nodeLabel: "ETC + O2 -> H2O + ~26-34 ATP",
        stageOrDate: "Inner Membrane",
        relation: "No O2 -> ETC stalls -> only 2 ATP",
      },
    },
  ],
  starterPrompt:
    "Trace the locations and outputs of Glycolysis, Krebs Cycle, and ETC, and explain what happens when oxygen is absent.",
  whiteboard: {
    title: "Aerobic Cellular Respiration Pathway",
    subject: "Biology",
    mode: "diagram",
    steps: [
      {
        stepNumber: 1,
        heading: "Stage 1 · Glycolysis (Cytoplasm)",
        visualBox: "[ Glucose (6C) ]  ==>  [ 2 Pyruvate (3C) ] + 2 net ATP + 2 NADH",
        explanation:
          "Occurs in the cytosol without requiring oxygen; produces small immediate ATP.",
      },
      {
        stepNumber: 2,
        heading: "Stage 2 · Krebs Cycle (Mitochondrial Matrix)",
        visualBox: "[ Acetyl-CoA ]  ==>  CO2 + 2 ATP + NADH + FADH2",
        explanation:
          "Releases carbon dioxide and loads electron carriers for the final stage.",
      },
      {
        stepNumber: 3,
        heading: "Stage 3 · ETC & O2 Acceptor (Inner Membrane)",
        visualBox: "[ NADH / FADH2 ] --(H+ gradient)--> ~26-34 ATP | O2 + e- + H+ -> H2O",
        explanation:
          "Without O2 to accept electrons, the ETC stalls and ATP drops back to ~2 ATP/glucose.",
      },
    ],
    finalTakeaway:
      "Oxygen keeps the Electron Transport Chain flowing by acting as the terminal electron acceptor, unlocking ~30-38 total ATP per glucose.",
  },
};

export const HISTORY_INDUSTRIAL_CARD: ConceptCardData = {
  id: "history-industrial-revolution",
  subject: "History",
  title: "First Industrial Revolution: Causes & Impact",
  subtitle:
    "Connect agricultural shifts, steam power, and factory urbanization in 18th-century Britain.",
  learningNotes: [
    "The Agricultural Revolution (crop rotation, enclosure acts) increased food output and displaced rural laborers toward towns.",
    "Britain held abundant accessible coal and iron deposits plus navigable rivers and colonial trade capital.",
    "James Watt's improved steam engine (1770s) freed factories from riverside waterwheels and powered railways and mines.",
    "Mechanized textile production shifted work from home-based cottage industry to centralized factories, driving rapid urbanization and new labor movements.",
  ],
  practiceQuestion:
    "Explain how agricultural changes, natural resources (coal/iron), and the steam engine interacted to launch the First Industrial Revolution in Britain, and describe one major social consequence of factory urbanization.",
  checkpoints: [
    {
      id: "agricultural_labor",
      title: "Agricultural Surplus & Labor Shift",
      description:
        "Explain how higher yields and enclosure acts freed/displaced rural workers who became factory labor.",
    },
    {
      id: "coal_iron_resources",
      title: "Coal & Iron Advantage",
      description:
        "Connect Britain's accessible coal and iron deposits to fueling machines, metallurgy, and transport.",
    },
    {
      id: "steam_engine_shift",
      title: "Steam Power & Factory Location",
      description:
        "Note that Watt's steam engine decoupled factories from rivers, enabling dense urban manufacturing hubs.",
    },
    {
      id: "social_consequence",
      title: "Urbanization & Labor Impact",
      description:
        "Describe rapid city growth, harsh factory conditions/child labor, or the emergence of labor unions and reform laws.",
    },
  ],
  referenceSolution: [
    "Worked Solution (First Industrial Revolution):",
    "1. Agricultural Revolution & enclosures raised food supply while displacing rural workers into towns as an industrial workforce.",
    "2. Britain's abundant coal and iron fueled steam boilers, machinery, and railways.",
    "3. Watt's steam engine removed reliance on riverside waterpower, allowing factories to cluster in growing cities.",
    "4. Social consequence: rapid urbanization produced overcrowded cities, long factory shifts, and eventually labor unions and factory reform legislation.",
  ].join("\n"),
  visualSteps: [
    {
      stepNumber: 1,
      title: "Agricultural Revolution",
      description: "Higher food yields & enclosures create a mobile labor pool.",
      highlights: {
        kind: "concept_node",
        nodeLabel: "Surplus Food & Urban Labor",
        stageOrDate: "Early-Mid 1700s",
        relation: "Rural workers move toward towns",
      },
    },
    {
      stepNumber: 2,
      title: "Coal, Iron & Steam Engine",
      description: "Watt's steam engine turns coal energy into industrial motion.",
      highlights: {
        kind: "concept_node",
        nodeLabel: "Steam-Powered Mechanization",
        stageOrDate: "1770s",
        relation: "Factories decouple from rivers",
      },
    },
    {
      stepNumber: 3,
      title: "Factory Urbanization",
      description: "Production centralizes in cities, reshaping work and society.",
      highlights: {
        kind: "concept_node",
        nodeLabel: "Urban Growth & Labor Reform",
        stageOrDate: "Late 1700s–1800s",
        relation: "Crowded cities -> unions & reform acts",
      },
    },
  ],
  starterPrompt:
    "Connect agricultural shifts, coal/iron, and steam power, plus one social impact of factory urbanization.",
  whiteboard: {
    title: "Cause-and-Effect Map · First Industrial Revolution",
    subject: "History",
    mode: "concept_map",
    steps: [
      {
        stepNumber: 1,
        heading: "Agricultural Shift -> Workforce",
        visualBox: "[ Crop Rotation + Enclosures ]  ==>  [ Surplus Food + Displaced Rural Labor ]",
        explanation:
          "Higher food output grew population while enclosures pushed farm workers toward cities.",
      },
      {
        stepNumber: 2,
        heading: "Coal, Iron & Steam Synergy",
        visualBox: "[ Abundant Coal/Iron ] + [ Watt Steam Engine (1770s) ]  ==>  [ Mobile Factories ]",
        explanation:
          "Factories no longer needed rivers for waterwheels and clustered near coal and towns.",
      },
      {
        stepNumber: 3,
        heading: "Urbanization & Labor Reform",
        visualBox: "[ Dense Factory Cities ]  ==>  [ Harsh Shifts & Child Labor ]  ==>  [ Unions & Reform Acts ]",
        explanation:
          "Industrial concentration transformed social classes, housing, and workers' rights movements.",
      },
    ],
    finalTakeaway:
      "Agricultural labor shifts, natural resources, and steam mechanization reinforced each other to industrialize Britain and trigger urban reform.",
  },
};

export const GEOGRAPHY_OROGRAPHIC_CARD: ConceptCardData = {
  id: "geography-rain-shadow",
  subject: "Geography",
  title: "Orographic Precipitation & Rain Shadow Effect",
  subtitle:
    "Trace moisture, cooling, condensation, and dry descending air across a mountain barrier.",
  learningNotes: [
    "Prevailing winds carry warm, moisture-laden air from an ocean or large body of water toward a coastal mountain range.",
    "As the air hits the windward slope, it is forced upward (orographic lift), expands under lower atmospheric pressure, and cools adiabatically.",
    "Cooling reaches the dew point, causing water vapor to condense into clouds and fall as heavy precipitation on the windward side.",
    "After crossing the crest, the now-dry air descends the leeward slope, compresses, and warms, creating an arid rain shadow.",
  ],
  practiceQuestion:
    "Trace what happens to warm, moist ocean air as it moves over a coastal mountain range from the windward side to the leeward side, explaining why the leeward region becomes a dry rain shadow.",
  checkpoints: [
    {
      id: "windward_lift_cooling",
      title: "Orographic Lift & Adiabatic Cooling",
      description:
        "Explain that moist air forced up the windward slope expands and cools as altitude increases.",
    },
    {
      id: "condensation_rain",
      title: "Condensation & Windward Precipitation",
      description:
        "Show that cooling to the dew point causes condensation, clouds, and rainfall/snow on the windward slope.",
    },
    {
      id: "leeward_descent_warming",
      title: "Leeward Descent & Compression Warming",
      description:
        "Explain that dry air descending the leeward slope compresses and warms, lowering relative humidity.",
    },
    {
      id: "rain_shadow_outcome",
      title: "Arid Rain Shadow",
      description:
        "Conclude that because moisture was lost on the windward side and descending air warms, the leeward side remains dry (rain shadow).",
    },
  ],
  referenceSolution: [
    "Worked Solution (Orographic Precipitation & Rain Shadow):",
    "1. Windward lift: Moist ocean air hits the mountain and rises up the windward slope, expanding and cooling adiabatically.",
    "2. Windward rain: As air cools to its dew point, vapor condenses into clouds and falls as rain/snow on the windward side.",
    "3. Leeward descent: Having lost most moisture, the dry air descends the leeward slope, compressing and warming.",
    "4. Result: Warming dry air suppresses cloud formation, creating an arid rain shadow on the leeward side.",
  ].join("\n"),
  visualSteps: [
    {
      stepNumber: 1,
      title: "Windward Ascent & Cooling",
      description: "Warm moist air rises up the mountain face and cools.",
      highlights: {
        kind: "concept_node",
        nodeLabel: "Moist Air Rises & Expands",
        stageOrDate: "Windward Slope",
        relation: "Adiabatic cooling toward dew point",
      },
    },
    {
      stepNumber: 2,
      title: "Condensation & Precipitation",
      description: "Water vapor condenses and falls on the windward side.",
      highlights: {
        kind: "concept_node",
        nodeLabel: "Clouds & Heavy Rainfall",
        stageOrDate: "Windward Crest",
        relation: "Air loses most moisture",
      },
    },
    {
      stepNumber: 3,
      title: "Leeward Rain Shadow",
      description: "Dry air descends, compresses, warms, and inhibits rain.",
      highlights: {
        kind: "concept_node",
        nodeLabel: "Warm Dry Air -> Rain Shadow",
        stageOrDate: "Leeward Slope",
        relation: "Compression warming lowers humidity",
      },
    },
  ],
  starterPrompt:
    "Trace the air mass from windward ascent to leeward descent and explain why a rain shadow forms.",
  whiteboard: {
    title: "Cross-Section · Orographic Lift & Rain Shadow",
    subject: "Geography",
    mode: "diagram",
    steps: [
      {
        stepNumber: 1,
        heading: "Windward Ascent & Cooling",
        visualBox: "Ocean Warm Moist Air  --/  Rises Windward Slope  (Expands & Cools)",
        explanation:
          "Forced upward motion lowers pressure so the rising air cools adiabatically.",
      },
      {
        stepNumber: 2,
        heading: "Dew Point & Windward Rain",
        visualBox: "Air cools to Dew Point  ==>  Condensation -> Clouds -> Heavy Windward Rain",
        explanation:
          "Moisture condenses and precipitates before air reaches the mountain crest.",
      },
      {
        stepNumber: 3,
        heading: "Leeward Descent & Arid Shadow",
        visualBox: "Crest  \\--> Dry Air Sinks & Compresses  ==>  Warms Up -> Rain Shadow Desert",
        explanation:
          "Compressing dry air raises temperature and lowers relative humidity, suppressing rain.",
      },
    ],
    finalTakeaway:
      "Mountains wring moisture out via windward cooling and leave warm, dry descending air on the leeward rain shadow.",
  },
};

export const DEFAULT_SUBJECT_CARD: ConceptCardData = BINARY_SEARCH_SUBJECT_CARD;

export const SUBJECT_PRESETS: readonly ConceptCardData[] = [
  BINARY_SEARCH_SUBJECT_CARD,
  CODING_STACK_CARD,
  MATH_QUADRATIC_CARD,
  PHYSICS_NEWTON_CARD,
  CHEMISTRY_STOICHIOMETRY_CARD,
  BIOLOGY_RESPIRATION_CARD,
  HISTORY_INDUSTRIAL_CARD,
  GEOGRAPHY_OROGRAPHIC_CARD,
];

export function getPresetsBySubject(
  subject: SubjectDomain
): readonly ConceptCardData[] {
  return SUBJECT_PRESETS.filter((card) => card.subject === subject);
}

/**
 * Returns the primary ready-to-try default example card for a given subject.
 */
export function getDefaultExampleForSubject(
  subject: SubjectDomain
): ConceptCardData {
  return (
    SUBJECT_PRESETS.find((card) => card.subject === subject) ??
    DEFAULT_SUBJECT_CARD
  );
}

function defaultWhiteboardMode(subject?: SubjectDomain): WhiteboardMode {
  switch (subject) {
    case "DSA & Coding":
      return "code_trace";
    case "Mathematics":
    case "Physics":
      return "formula";
    case "History":
    case "Custom Notes":
      return "concept_map";
    default:
      return "diagram";
  }
}

/**
 * Returns structured WhiteboardData from any ConceptCardData (using its explicit
 * whiteboard if present, or synthesizing step blocks cleanly from visualSteps/notes).
 */
export function buildWhiteboardFromCard(card: ConceptCardData): WhiteboardData {
  if (card.whiteboard) {
    return card.whiteboard;
  }

  const subject = card.subject ?? "Custom Notes";
  const mode = defaultWhiteboardMode(card.subject);

  if (card.visualSteps && card.visualSteps.length > 0) {
    return {
      title: card.title,
      subject,
      mode,
      steps: card.visualSteps.map((step) => {
        const { highlights } = step;
        const visualBox =
          highlights.kind === "equation"
            ? `${highlights.before ?? ""}  ==>  ${highlights.after ?? ""}`.trim()
            : highlights.kind === "reaction"
              ? `${highlights.reactants ?? ""}  -->  ${highlights.products ?? ""}`.trim()
              : highlights.kind === "array_pointers"
                ? `low=${highlights.low ?? "?"}  mid=${highlights.mid ?? "?"}  high=${highlights.high ?? "?"}  val=${highlights.inspectedValue ?? "?"}`
                : `${highlights.nodeLabel ?? step.title}${highlights.relation ? `\n-> ${highlights.relation}` : ""}`;

        return {
          stepNumber: step.stepNumber,
          heading: step.title,
          visualBox,
          explanation: step.description,
        };
      }),
      finalTakeaway: card.subtitle,
    };
  }

  return {
    title: card.title,
    subject,
    mode,
    steps: card.learningNotes.slice(0, 4).map((note, idx) => ({
      stepNumber: idx + 1,
      heading: `Step ${idx + 1}`,
      visualBox: note,
      explanation: card.checkpoints[idx]?.description ?? note,
    })),
    finalTakeaway: card.subtitle,
  };
}

/**
 * Generates deterministic AlgoVision-style VisualStep nodes from plain study notes
 * when a learner builds a custom Concept Card without an LLM round-trip.
 */
export function buildVisualStepsFromNotes(
  notes: readonly string[]
): VisualStep[] {
  return notes.slice(0, 4).map((note, idx) => ({
    stepNumber: idx + 1,
    title: `Concept Step ${idx + 1}`,
    description: note,
    highlights: {
      kind: "concept_node",
      nodeLabel: `Step ${idx + 1}`,
      stageOrDate: "Study Note",
      relation: note,
    },
  }));
}

export function buildCustomSubjectCard(params: {
  title: string;
  notes: string;
  practiceQuestion: string;
  referenceSolution?: string;
  subject?: SubjectDomain;
}): ConceptCardData {
  const parsedNotes = params.notes
    .split(/\n+/)
    .map((line) => line.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter(Boolean);

  const learningNotes =
    parsedNotes.length > 0 ? parsedNotes.slice(0, 8) : [params.notes.trim()];
  const title = params.title.trim() || "Custom Study Topic";
  const practiceQuestion = params.practiceQuestion.trim();

  const checkpoints: ConceptCheckpoint[] = learningNotes
    .slice(0, 4)
    .map((note, idx) => ({
      id: `custom_cp_${idx + 1}`,
      title: `Key Point ${idx + 1}`,
      description: note,
    }));

  const referenceSolution =
    params.referenceSolution?.trim() ||
    [
      `Worked Reference (${title}):`,
      ...checkpoints.map((cp, idx) => `${idx + 1}. ${cp.description}`),
    ].join("\n");

  const builtCard: ConceptCardData = {
    id: `custom-${Date.now()}`,
    subject: params.subject ?? "Custom Notes",
    title,
    subtitle: "Custom study material & practice problem.",
    learningNotes,
    practiceQuestion,
    checkpoints,
    referenceSolution,
    visualSteps: buildVisualStepsFromNotes(learningNotes),
    starterPrompt: `Explain your answer to: ${practiceQuestion}`,
  };

  return {
    ...builtCard,
    whiteboard: buildWhiteboardFromCard(builtCard),
  };
}
