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

export const CONCEPT_CARD: ConceptCardData = {
  id: "binary-search",
  title: "Binary Search on a Sorted Array",
  subtitle:
    "Trace how Binary Search locates target 31 in a zero-indexed ascending array.",
  formula: BINARY_SEARCH_FORMULA,
  timeComplexity: BINARY_SEARCH_TIME_COMPLEXITY,
  spaceComplexity: BINARY_SEARCH_SPACE_COMPLEXITY,
  learningNotes: BINARY_SEARCH_LEARNING_NOTES,
  practiceQuestion:
    "Explain step by step how Binary Search locates target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56], including initial low/high bounds, each mid calculation, boundary updates, final index, and total middle elements inspected.",
  array: BINARY_SEARCH_ARRAY,
  target: BINARY_SEARCH_TARGET,
  checkpoints: REQUIRED_CHECKPOINTS,
  referenceIterations: REFERENCE_ITERATIONS,
  referenceSolution: formatWorkedSolution(),
  midSequence: MID_SEQUENCE,
  finalIndex: FINAL_INDEX,
  middleElementsInspected: MIDDLE_ELEMENTS_INSPECTED,
  starterPrompt:
    "Explain how Binary Search finds target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56], starting with low, high, and your first mid calculation.",
};

export const SERVLET_CONFIG_CONTEXT_CARD: ConceptCardData = {
  id: "java-servlets-config-context",
  title: "Java Servlets: ServletConfig vs ServletContext",
  subtitle:
    "Distinguish per-servlet initialization parameters from application-wide shared context.",
  learningNotes: [
    "ServletConfig is created once per servlet by the container and holds initialization parameters scoped strictly to that single servlet.",
    "ServletContext is a single shared object per web application (per JVM) accessible by all servlets and filters in the app.",
    "In web.xml, ServletConfig parameters are declared via <init-param> inside a specific <servlet> block, whereas ServletContext parameters use <context-param> directly under <web-app>.",
    "Inside a servlet, retrieve per-servlet params via getServletConfig().getInitParameter(name) and app-wide params via getServletContext().getInitParameter(name).",
    "ServletContext also enables cross-servlet attribute sharing (setAttribute / getAttribute) across requests, while ServletConfig does not share parameters across different servlets.",
  ],
  practiceQuestion:
    "A Java web app has two servlets, AuthServlet and ReportServlet. The app needs a shared databaseUrl accessible to both servlets, plus a maxLoginAttempts value used only by AuthServlet. Explain which object (ServletConfig or ServletContext) stores each parameter, how each is configured and read, and what happens if ReportServlet calls getServletConfig().getInitParameter(\"maxLoginAttempts\").",
  checkpoints: [
    {
      id: "scope_distinction",
      title: "Per-Servlet vs. App-Wide Scope",
      description:
        "Assign maxLoginAttempts to ServletConfig (per-servlet) and databaseUrl to ServletContext (shared across the web application).",
    },
    {
      id: "configuration_tags",
      title: "Deployment Configuration",
      description:
        "Explain <init-param> inside AuthServlet's <servlet> declaration (or @WebInitParam) vs. <context-param> at the <web-app> level.",
    },
    {
      id: "retrieval_methods",
      title: "API Retrieval Methods",
      description:
        "Show getServletConfig().getInitParameter(\"maxLoginAttempts\") vs. getServletContext().getInitParameter(\"databaseUrl\").",
    },
    {
      id: "isolation_behavior",
      title: "Cross-Servlet Isolation",
      description:
        "Explain that ReportServlet calling getServletConfig().getInitParameter(\"maxLoginAttempts\") returns null because ServletConfig is isolated per servlet.",
    },
  ],
  referenceSolution: [
    "Worked Solution (ServletConfig vs ServletContext):",
    "1. Scope mapping: Store maxLoginAttempts in AuthServlet's ServletConfig (per-servlet scope) and databaseUrl in ServletContext (application-wide scope shared by both AuthServlet and ReportServlet).",
    "2. Configuration: Declare maxLoginAttempts using <init-param> inside AuthServlet's <servlet> element (or @WebInitParam on AuthServlet), and declare databaseUrl using <context-param> directly under <web-app> in web.xml.",
    "3. Retrieval: AuthServlet reads getServletConfig().getInitParameter(\"maxLoginAttempts\"); both servlets read getServletContext().getInitParameter(\"databaseUrl\").",
    "4. Isolation result: When ReportServlet calls getServletConfig().getInitParameter(\"maxLoginAttempts\"), it receives null because each servlet has its own separate ServletConfig instance.",
  ].join("\n"),
  starterPrompt:
    "Explain which object (ServletConfig or ServletContext) holds databaseUrl vs. maxLoginAttempts, how each is configured/read, and what ReportServlet gets if it requests maxLoginAttempts.",
};

export const HIBERNATE_VERSIONING_CARD: ConceptCardData = {
  id: "hibernate-object-versioning",
  title: "Hibernate Optimistic Locking (@Version)",
  subtitle:
    "Prevent lost updates across concurrent transactions using entity versioning.",
  learningNotes: [
    "Hibernate implements optimistic concurrency control using a @Version field (numeric counter or timestamp) mapped to a database version column.",
    "Hibernate automatically initializes and increments the version field on entity updates; application code should never manually mutate @Version.",
    "On flush/commit of an update, Hibernate appends the prior version to the SQL predicate: UPDATE table SET ..., version = version + 1 WHERE id = ? AND version = ?.",
    "If another transaction already updated and committed the row, the WHERE clause matches 0 rows.",
    "When 0 rows are affected, Hibernate throws StaleObjectStateException (wrapped in JPA as OptimisticLockException) and rolls back the conflicting update so no silent lost update occurs.",
  ],
  practiceQuestion:
    "Two concurrent transactions T1 and T2 both load Order(id=42, version=1, total=100). T1 updates total to 120 and commits first. T2 then updates total to 150 and attempts to commit. Trace the SQL executed by T1 and T2, the resulting database version, and what happens to T2.",
  checkpoints: [
    {
      id: "t1_sql_and_version",
      title: "T1 Update & Version Increment",
      description:
        "Show T1 executes UPDATE orders SET total = 120, version = 2 WHERE id = 42 AND version = 1, succeeding (1 row affected) and advancing DB version to 2.",
    },
    {
      id: "t2_stale_sql",
      title: "T2 Stale Version Predicate",
      description:
        "Show T2 still executes WHERE id = 42 AND version = 1, which matches 0 rows because the database row now has version = 2.",
    },
    {
      id: "exception_and_rollback",
      title: "Conflict Detection & Exception",
      description:
        "Explain that 0 updated rows causes Hibernate/JPA to throw OptimisticLockException (wrapping StaleObjectStateException), preventing T2 from overwriting T1's update.",
    },
    {
      id: "managed_version_rule",
      title: "Hibernate-Managed @Version Rule",
      description:
        "Note that Hibernate manages @Version automatically (manual version edits bypass or corrupt optimistic checks).",
    },
  ],
  referenceSolution: [
    "Worked Solution (Hibernate @Version Optimistic Locking):",
    "1. T1 commits first: Hibernate executes UPDATE orders SET total = 120, version = 2 WHERE id = 42 AND version = 1. One row matches, so the update commits and the database version becomes 2.",
    "2. T2 attempts to commit next using its stale in-memory version (1): Hibernate executes UPDATE orders SET total = 150, version = 2 WHERE id = 42 AND version = 1.",
    "3. Because the row in the database now has version = 2, T2's WHERE clause affects 0 rows.",
    "4. Hibernate detects the 0-row update and throws StaleObjectStateException (JPA OptimisticLockException), aborting T2's commit and preventing a lost update of T1's change.",
  ].join("\n"),
  starterPrompt:
    "Trace the SQL statements, version checks, and outcome when T1 commits before T2 on Order(id=42, version=1).",
};

export const PRESET_CONCEPT_CARDS: readonly ConceptCardData[] = [
  CONCEPT_CARD,
  SERVLET_CONFIG_CONTEXT_CARD,
  HIBERNATE_VERSIONING_CARD,
];
