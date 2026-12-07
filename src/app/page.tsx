"use client";

import Link from "next/link";
import { useState } from "react";

type HeroPreviewMode = "whiteboard" | "coach";

interface WhiteboardPreviewStep {
  step: number;
  label: string;
  visualBox: string;
  note: string;
}

interface LiveDemoSubject {
  id: "dsa" | "math" | "physics";
  label: string;
  topic: string;
  question: string;
  hints: [string, string, string];
  whiteboardTitle: string;
  whiteboardBox: string;
  explanation: string;
}

interface FrameworkStep {
  number: string;
  title: string;
  description: string;
  badge: string;
}

interface SubjectCardItem {
  title: string;
  tag: string;
  outcome: string;
  quote: string;
  student: string;
  bgClass: string;
  borderClass: string;
  badgeClass: string;
}

interface FaqItem {
  question: string;
  answer: string;
}

const WHITEBOARD_PREVIEW_STEPS: readonly WhiteboardPreviewStep[] = [
  {
    step: 1,
    label: "Initialize Bounds",
    visualBox: `arr = [2, 5, 8, 12, 16, 23, 38]  |  target = 23\nlow = 0 (2),  high = 6 (38),  mid = 3 -> arr[3] = 12`,
    note: "Start at the middle index (3). Since 12 < 23, the target cannot lie in the left half.",
  },
  {
    step: 2,
    label: "Discard Left Half",
    visualBox: `Discard indices 0..3 -> move low = mid + 1 = 4\nWindow: [16, 23, 38]  |  low = 4, high = 6, mid = 5`,
    note: "Halving the search window cuts O(n) scanning down to O(log n) comparisons.",
  },
  {
    step: 3,
    label: "Target Locked",
    visualBox: `arr[5] == 23  ->  MATCH FOUND at index 5\nTotal comparisons: 2  (instead of 6 linear checks)`,
    note: "Dry-run confirmed: return index 5 cleanly without touching out-of-bounds indices.",
  },
];

const LIVE_DEMO_SUBJECTS: readonly LiveDemoSubject[] = [
  {
    id: "dsa",
    label: "DSA & Coding",
    topic: "Binary Search Boundary Update",
    question:
      "In binary search on a sorted array, why do we update low = mid + 1 instead of low = mid when arr[mid] < target?",
    hints: [
      "Think about what happens when low and high are adjacent (for example, low = 4, high = 5) and mid rounds down.",
      "If arr[mid] is already strictly less than target, can index mid ever be the answer?",
      "Auto-Reveal Unlocked: Using low = mid leaves mid inside the search space, risking an infinite loop when high - low === 1.",
    ],
    whiteboardTitle: "Whiteboard Reveal: Preventing Infinite Loops",
    whiteboardBox: `low = 4, high = 5 -> mid = Math.floor((4 + 5) / 2) = 4\nIf low = mid -> low stays 4 forever!\nFix: low = mid + 1 shrinks [4..5] -> [5..5]`,
    explanation:
      "Because arr[mid] < target already eliminated index mid, excluding it guarantees every iteration strictly reduces high - low.",
  },
  {
    id: "math",
    label: "Mathematics",
    topic: "Chain Rule Derivative",
    question:
      "Find the derivative of f(x) = (3x^2 + 1)^4 and explain which part acts as the outer vs. inner function.",
    hints: [
      "Identify the outer power shell u^4 first, keeping the inside expression u = 3x^2 + 1 untouched in step 1.",
      "Now differentiate the inner polynomial u = 3x^2 + 1 and multiply it onto the outer derivative.",
      "Auto-Reveal Unlocked: f'(x) = 4(3x^2 + 1)^3 * 6x = 24x(3x^2 + 1)^3.",
    ],
    whiteboardTitle: "Whiteboard Reveal: Outer-Inner Decomposition",
    whiteboardBox: `Outer: g(u) = u^4   -> g'(u) = 4u^3\nInner: u(x) = 3x^2 + 1 -> u'(x) = 6x\nProduct: 4(3x^2 + 1)^3 * (6x) = 24x(3x^2 + 1)^3`,
    explanation:
      "Multiply the rate of change of the outer shell by the rate of change of the inner polynomial.",
  },
  {
    id: "physics",
    label: "Physics",
    topic: "Ohm's Law & Series Resistance",
    question:
      "A 12 V battery drives two resistors in series: R1 = 2 Ω and R2 = 4 Ω. What is the voltage drop across R2?",
    hints: [
      "First combine resistors in series to find total circuit resistance R_total = R1 + R2.",
      "Use I = V / R_total to find the shared current, then apply V2 = I * R2.",
      "Auto-Reveal Unlocked: R_total = 6 Ω -> I = 12 V / 6 Ω = 2 A -> V2 = 2 A * 4 Ω = 8 V.",
    ],
    whiteboardTitle: "Whiteboard Reveal: Series Current Loop",
    whiteboardBox: `R_total = 2 Ω + 4 Ω = 6 Ω\nCurrent I = 12 V / 6 Ω = 2.0 A\nVoltage across R2 = 2.0 A × 4 Ω = 8 V`,
    explanation:
      "Series components share identical current; the larger resistor takes the proportional share of voltage.",
  },
];

const FRAMEWORK_STEPS: readonly FrameworkStep[] = [
  {
    number: "01",
    title: "Pick Subject or Add Topic + Notes",
    badge: "Grounded Context",
    description:
      "Jump straight into 7+ preloaded subjects or paste your own lecture notes, formulas, or syllabus so every prompt matches your class.",
  },
  {
    number: "02",
    title: "Ask \"Explain Me\" on Whiteboard",
    badge: "Visual Breakdown",
    description:
      "Convert dense theory into structured diagrams, code dry-runs, equations, and step-by-step plain-English takeaways you can step through at your pace.",
  },
  {
    number: "03",
    title: "Solve Quiz & Similar Questions (3 Hints)",
    badge: "Active Recall",
    description:
      "Submit your answer or code snippet. Receive up to 3 progressive hints before the full worked solution auto-reveals directly onto the Whiteboard.",
  },
  {
    number: "04",
    title: "Strict Topic-Focus Guardrail",
    badge: "Zero Distractions",
    description:
      "Off-topic chats and casual detours are gently redirected back to your active problem—and never burn any of your 3 study hints.",
  },
];

const SUBJECT_RESULTS: readonly SubjectCardItem[] = [
  {
    title: "DSA & Coding",
    tag: "Dry-Runs + Code Traces",
    outcome: "Pointer & recursion mastery",
    quote:
      "\"Stepping through binary search indices on the Whiteboard stopped me from guessing mid + 1 vs mid - 1.\"",
    student: "Aarav K. · CS Sophomore",
    bgClass: "bg-[#E8F5EF]",
    borderClass: "border-[#C5E3D4]",
    badgeClass: "bg-[#133A2C] text-white",
  },
  {
    title: "Mathematics",
    tag: "Step Equations + Proofs",
    outcome: "Cleaner calculus & algebra",
    quote:
      "\"When I miss a chain-rule factor, Hint 1 nudges my inner derivative instead of spoiling the whole proof.\"",
    student: "Maya R. · Pre-Med Track",
    bgClass: "bg-[#FDF6E9]",
    borderClass: "border-[#EFE0BE]",
    badgeClass: "bg-[#1E5641] text-white",
  },
  {
    title: "Physics & Chemistry",
    tag: "Formulas + Laws",
    outcome: "Visual unit & law checks",
    quote:
      "\"Using Similar Questions after every Ohm's Law and equilibrium problem locked the formulas in before midterms.\"",
    student: "Daniel T. · Engineering",
    bgClass: "bg-[#FCEEF2]",
    borderClass: "border-[#F1D2DC]",
    badgeClass: "bg-[#133A2C] text-white",
  },
  {
    title: "Biology & History",
    tag: "Custom Notes + Timelines",
    outcome: "Concept maps from notes",
    quote:
      "\"I pasted two pages of cellular respiration notes and got instant Whiteboard flowcharts and recall quizzes.\"",
    student: "Sofia L. · Honors Bio",
    bgClass: "bg-[#EBF4FC]",
    borderClass: "border-[#CBE0F4]",
    badgeClass: "bg-[#1E5641] text-white",
  },
];

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "How is StudyForge AI different from a regular AI chatbot?",
    answer:
      "Instead of dumping a wall of text or handing over the answer immediately, StudyForge pairs a live Interactive Whiteboard with a structured 3-Hint Socratic Coach. You see visual diagrams and code dry-runs first, test your own thinking, and earn true mastery.",
  },
  {
    question: "What happens if I still can't solve a problem after 3 hints?",
    answer:
      "On your 3rd unsuccessful attempt (or whenever you ask to see the full answer), StudyForge automatically triggers Auto-Reveal: the complete worked solution unlocks and renders step-by-step onto the Whiteboard so you never stay stuck.",
  },
  {
    question: "Can I study from my own class notes or custom syllabus?",
    answer:
      "Yes. Click '+ Add Topic' inside the workspace, choose any subject, enter your topic name, and paste your notes. StudyForge builds a starter question, solution key, and Whiteboard steps tailored directly to your notes.",
  },
  {
    question: "What does the Strict Topic-Focus Guardrail do?",
    answer:
      "If you type casual chat, jokes, or unrelated questions mid-session, the coach keeps you locked on your study question without consuming any of your 3 hints.",
  },
  {
    question: "Which subjects can I practice right away?",
    answer:
      "Every subject preset—DSA & Coding, Mathematics, Physics, Chemistry, Biology, History, and Geography—comes with a ready-to-solve example question, notes, and Whiteboard steps the moment you open it.",
  },
];

function BrandLogoMark() {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#133A2C] text-white shadow-sm">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 6.5C4 5.12 5.12 4 6.5 4H12V19.5H6.5C5.12 19.5 4 18.38 4 17V6.5Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M20 6.5C20 5.12 18.88 4 17.5 4H12V19.5H17.5C18.88 19.5 20 18.38 20 17V6.5Z"
          stroke="#9CE2C3"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M15.5 9L17.5 11L15.5 13"
          stroke="#9CE2C3"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function CheckBadgeIcon() {
  return (
    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E8F5EF] text-[#247A57]">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M3.5 8.2L6.6 11.2L12.5 5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export default function EditorialLandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive Hero Preview controls
  const [heroMode, setHeroMode] = useState<HeroPreviewMode>("whiteboard");
  const [heroStepIndex, setHeroStepIndex] = useState(0);

  // Interactive Pain-Point Split Live Example controls
  const [demoSubjectId, setDemoSubjectId] = useState<LiveDemoSubject["id"]>("dsa");
  const [demoHintStage, setDemoHintStage] = useState<0 | 1 | 2 | 3>(1);

  // Interactive FAQ Accordion
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const activeWhiteboardStep = WHITEBOARD_PREVIEW_STEPS[heroStepIndex];
  const activeDemoSubject =
    LIVE_DEMO_SUBJECTS.find((item) => item.id === demoSubjectId) ??
    LIVE_DEMO_SUBJECTS[0];

  function handleSelectDemoSubject(subjectId: LiveDemoSubject["id"]) {
    setDemoSubjectId(subjectId);
    setDemoHintStage(1);
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#14241E]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#D7E8E0]/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandLogoMark />
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-tight text-[#14241E] sm:text-lg">
                StudyForge AI
              </span>
              <span className="hidden text-[11px] font-semibold tracking-wide text-[#247A57] sm:block">
                Whiteboard &amp; 3-Hint Tutor
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-7 text-sm font-semibold text-[#4B6158] md:flex"
          >
            <a
              href="#features"
              className="transition-colors hover:text-[#133A2C]"
            >
              Features
            </a>
            <a
              href="#subjects"
              className="transition-colors hover:text-[#133A2C]"
            >
              Subjects
            </a>
            <a
              href="#how-it-works"
              className="transition-colors hover:text-[#133A2C]"
            >
              How It Works
            </a>
            <a href="#faq" className="transition-colors hover:text-[#133A2C]">
              FAQ
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/login"
              className="rounded-full px-4 py-2 text-sm font-semibold text-[#14241E] transition-colors hover:bg-[#EDF6F2] hover:text-[#133A2C]"
            >
              Log In
            </Link>
            <Link
              href="/study"
              className="sf-btn-primary rounded-full px-5 py-2.5 text-sm font-bold shadow-sm"
            >
              Get Started Free
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center rounded-xl border border-[#D7E8E0] bg-white p-2 text-[#14241E] md:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {mobileMenuOpen ? (
                <path
                  d="M6 6L18 18M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7H20M4 12H20M4 17H20"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#D7E8E0] bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-semibold text-[#4B6158]">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-2 py-1.5 hover:bg-[#EDF6F2]"
              >
                Features
              </a>
              <a
                href="#subjects"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-2 py-1.5 hover:bg-[#EDF6F2]"
              >
                Subjects
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-2 py-1.5 hover:bg-[#EDF6F2]"
              >
                How It Works
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-2 py-1.5 hover:bg-[#EDF6F2]"
              >
                FAQ
              </a>
              <div className="mt-2 flex flex-col gap-2 border-t border-[#D7E8E0] pt-3">
                <Link
                  href="/login"
                  className="sf-btn-secondary rounded-full px-4 py-2.5 text-center text-sm font-semibold"
                >
                  Log In
                </Link>
                <Link
                  href="/study"
                  className="sf-btn-primary rounded-full px-4 py-2.5 text-center text-sm font-bold"
                >
                  Get Started Free
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section className="sf-hero-gradient border-b border-[#D7E8E0]/80">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8">
            {/* Hero Left Column */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D7E8E0] bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#247A57] shadow-xs">
                <span className="h-2 w-2 rounded-full bg-[#247A57]" />
                AI-Powered Socratic &amp; Whiteboard Tutor
              </div>

              <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-[#14241E] sm:text-5xl lg:text-[3.25rem]">
                Transform Your Grades with Personalized{" "}
                <span className="text-[#247A57]">Interactive Learning</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4B6158] sm:text-lg">
                Bring your own notes or jump into any subject. StudyForge
                explains concepts step-by-step on an Interactive Whiteboard and
                coaches you through practice problems with a 3-hint mastery loop.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/study"
                  className="sf-btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold sm:text-base"
                >
                  Start Studying Free
                  <span aria-hidden="true">-&gt;</span>
                </Link>
                <a
                  href="#live-preview"
                  className="sf-btn-secondary inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold sm:text-base"
                >
                  Try Live Example
                </a>
              </div>

              {/* Compact Stat Cards */}
              <div className="mt-9 grid max-w-lg grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#D7E8E0] bg-white/95 p-4 shadow-xs">
                  <div className="text-2xl font-extrabold tracking-tight text-[#133A2C]">
                    7+ Core Subjects
                  </div>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-[#4B6158]">
                    DSA &amp; Coding, Mathematics, Physics, Chemistry, Biology,
                    History &amp; Geography ready out of the box.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#D7E8E0] bg-white/95 p-4 shadow-xs">
                  <div className="text-2xl font-extrabold tracking-tight text-[#247A57]">
                    3-Hint Mastery Loop
                  </div>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-[#4B6158]">
                    Targeted nudges guide your reasoning before the full worked
                    solution auto-reveals on the Whiteboard.
                  </p>
                </div>
              </div>
            </div>

            {/* Hero Right Column: Interactive Whiteboard + 3-Hint Study Coach Preview */}
            <div className="lg:col-span-6">
              <div className="relative">
                {/* Floating Top Pill */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:px-2">
                  <button
                    type="button"
                    onClick={() => setHeroMode("whiteboard")}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold shadow-sm transition-all ${
                      heroMode === "whiteboard"
                        ? "border-[#133A2C] bg-[#133A2C] text-white"
                        : "border-[#D7E8E0] bg-white text-[#14241E] hover:bg-[#EDF6F2]"
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full bg-[#34D399]" />
                    Explain on Whiteboard
                  </button>

                  <button
                    type="button"
                    onClick={() => setHeroMode("coach")}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold shadow-sm transition-all ${
                      heroMode === "coach"
                        ? "border-[#133A2C] bg-[#133A2C] text-white"
                        : "border-[#D7E8E0] bg-white text-[#14241E] hover:bg-[#EDF6F2]"
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full bg-[#247A57]" />
                    Quiz &amp; Similar Questions
                  </button>
                </div>

                {/* Framed Interactive Workspace Card */}
                <div className="sf-hero-frame overflow-hidden p-5 sm:p-6">
                  {/* Window Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D7E8E0] pb-4">
                    <div>
                      <span className="rounded-full bg-[#E8F5EF] px-2.5 py-1 text-[11px] font-bold text-[#247A57]">
                        Live Workspace Preview
                      </span>
                      <h2 className="mt-1.5 text-base font-extrabold text-[#14241E]">
                        {heroMode === "whiteboard"
                          ? "Whiteboard · Binary Search Code Trace"
                          : "3-Hint Study Coach · Active Recall"}
                      </h2>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4B6158]">
                      <span className="rounded-lg border border-[#D7E8E0] bg-[#F3F9F6] px-2.5 py-1">
                        DSA &amp; Coding
                      </span>
                    </div>
                  </div>

                  {heroMode === "whiteboard" ? (
                    <div className="mt-4 space-y-4">
                      {/* Step Selector */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {WHITEBOARD_PREVIEW_STEPS.map((item, idx) => (
                            <button
                              key={item.step}
                              type="button"
                              onClick={() => setHeroStepIndex(idx)}
                              className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                                heroStepIndex === idx
                                  ? "bg-[#133A2C] text-white"
                                  : "bg-[#EDF6F2] text-[#4B6158] hover:bg-[#D7E8E0]"
                              }`}
                            >
                              Step {item.step}: {item.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Monospace Visual Diagram Box */}
                      <div className="rounded-2xl border border-[#D7E8E0] bg-[#F3F9F6] p-4">
                        <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#247A57]">
                          <span>Whiteboard Canvas · Step {activeWhiteboardStep.step} of 3</span>
                          <span>Mode: code_trace</span>
                        </div>
                        <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[#14241E] sm:text-[13px]">
                          {activeWhiteboardStep.visualBox}
                        </pre>
                      </div>

                      <p className="rounded-xl border border-[#D7E8E0] bg-white px-4 py-3 text-sm leading-relaxed text-[#4B6158]">
                        <strong className="font-bold text-[#14241E]">
                          Coach Note:
                        </strong>{" "}
                        {activeWhiteboardStep.note}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3.5">
                      <div className="rounded-2xl border border-[#D7E8E0] bg-[#F3F9F6] p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#247A57]">
                            Quiz Me · Similar Problem
                          </span>
                          <span className="rounded-full bg-[#1E5641] px-2.5 py-0.5 text-[11px] font-bold text-white">
                            Hint 2 / 3 Active
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-semibold text-[#14241E]">
                          Given sorted array `[2, 4, 4, 4, 9]`, how do you
                          adjust binary search to find the{" "}
                          <span className="text-[#247A57]">first index</span> of
                          `4`?
                        </p>
                      </div>

                      <div className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#133A2C] px-4 py-2.5 text-xs font-medium text-white sm:text-sm">
                          When arr[mid] == 4, I can just return mid immediately!
                        </div>
                      </div>

                      <div className="rounded-2xl rounded-bl-sm border border-[#D7E8E0] bg-[#E8F5EF] p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#247A57] px-2.5 py-0.5 text-[11px] font-bold text-white">
                            Hint 2 of 3
                          </span>
                          <span className="text-xs font-bold text-[#133A2C]">
                            Auto-reveal unlocks on Hint 3
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#14241E] sm:text-sm">
                          Returning `mid` stops at index 2—but index 1 also
                          holds `4`. Record `ans = mid`, then which side should
                          you keep searching?
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Footer Strip Inside Hero Card */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#D7E8E0] pt-4 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-[#4B6158]">
                      <span className="inline-block h-2 w-2 rounded-full bg-[#247A57]" />
                      Topic-Focus Guardrail Active
                    </div>
                    <Link
                      href="/study"
                      className="font-bold text-[#247A57] hover:text-[#133A2C]"
                    >
                      Open Full Workspace -&gt;
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pain-Point & Solution Split Section */}
        <section
          id="live-preview"
          className="scroll-mt-20 bg-[#FFFFFF] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-block rounded-full bg-[#EDF6F2] px-3.5 py-1 text-xs font-bold tracking-wide text-[#247A57]">
                Learn Deeper, Not Passive
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#14241E] sm:text-4xl">
                Are you struggling to understand tough topics without just
                copying answers?
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Visual Interactive Preview Card */}
              <div className="lg:col-span-6">
                <div className="sf-card overflow-hidden p-5 sm:p-6">
                  {/* Subject Pill Selector */}
                  <div className="flex flex-wrap items-center gap-2 border-b border-[#D7E8E0] pb-4">
                    {LIVE_DEMO_SUBJECTS.map((subj) => (
                      <button
                        key={subj.id}
                        type="button"
                        onClick={() => handleSelectDemoSubject(subj.id)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                          demoSubjectId === subj.id
                            ? "bg-[#133A2C] text-white"
                            : "bg-[#EDF6F2] text-[#4B6158] hover:bg-[#D7E8E0]"
                        }`}
                      >
                        {subj.label}
                      </button>
                    ))}
                  </div>

                  {/* Active Question */}
                  <div className="mt-4 rounded-2xl border border-[#D7E8E0] bg-[#F3F9F6] p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#247A57]">
                      {activeDemoSubject.topic}
                    </div>
                    <p className="mt-1.5 text-sm font-bold leading-snug text-[#14241E]">
                      {activeDemoSubject.question}
                    </p>
                  </div>

                  {/* Interactive 3-Hint Progression Buttons */}
                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#4B6158]">
                      <span>Click to preview 3-Hint Auto-Reveal:</span>
                      <span className="text-[#247A57]">
                        Hint {demoHintStage} of 3
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {([1, 2, 3] as const).map((stage) => (
                        <button
                          key={stage}
                          type="button"
                          onClick={() => setDemoHintStage(stage)}
                          className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                            demoHintStage === stage
                              ? "border-[#133A2C] bg-[#133A2C] text-white"
                              : "border-[#D7E8E0] bg-white text-[#14241E] hover:bg-[#EDF6F2]"
                          }`}
                        >
                          {stage === 3 ? "Hint 3 -> Reveal" : `Hint ${stage} / 3`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Hint / Auto-Reveal Output */}
                  {demoHintStage > 0 && (
                    <div className="mt-4 space-y-3">
                      <div
                        className={`rounded-2xl border p-4 text-sm leading-relaxed ${
                          demoHintStage === 3
                            ? "border-[#247A57] bg-[#E8F5EF] text-[#14241E]"
                            : "border-[#D7E8E0] bg-[#FDF6E9] text-[#14241E]"
                        }`}
                      >
                        <span className="mb-1 inline-block rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#133A2C]">
                          {demoHintStage === 3
                            ? "Auto-Revealed Solution"
                            : `Progressive Hint ${demoHintStage} of 3`}
                        </span>
                        <p className="mt-1 text-sm">
                          {activeDemoSubject.hints[demoHintStage - 1]}
                        </p>
                      </div>

                      {demoHintStage === 3 && (
                        <div className="rounded-2xl border border-[#D7E8E0] bg-[#133A2C] p-4 text-white">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CE2C3]">
                            {activeDemoSubject.whiteboardTitle}
                          </div>
                          <pre className="mt-2 overflow-x-auto font-mono text-xs leading-relaxed text-[#E8F5EF]">
                            {activeDemoSubject.whiteboardBox}
                          </pre>
                          <p className="mt-2 text-xs text-[#D7E8E0]">
                            {activeDemoSubject.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Right 3-Point Checklist */}
              <div className="lg:col-span-6">
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <CheckBadgeIcon />
                    <div>
                      <h3 className="text-lg font-extrabold text-[#14241E]">
                        1. Explain Me on Whiteboard
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4B6158] sm:text-base">
                        Stuck on a complex proof, algorithm, or circuit? Ask
                        &ldquo;Explain Me&rdquo; to draw step-by-step visual
                        diagrams, equations, and code dry-run tables directly on
                        the interactive board.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <CheckBadgeIcon />
                    <div>
                      <h3 className="text-lg font-extrabold text-[#14241E]">
                        2. Quiz Me &amp; Similar Questions
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4B6158] sm:text-base">
                        Generate real coding challenges or conceptual questions
                        grounded in your own pasted notes, plus instant
                        related questions testing the exact same pattern.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <CheckBadgeIcon />
                    <div>
                      <h3 className="text-lg font-extrabold text-[#14241E]">
                        3. 3-Hint Auto-Reveal Solver
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4B6158] sm:text-base">
                        Test your solution first. Each attempt unlocks one
                        targeted nudge (`Hint 1`, `Hint 2`, `Hint 3`) before
                        automatically revealing the full step-by-step answer.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <Link
                    href="/study"
                    className="sf-btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold"
                  >
                    Explore Workspace
                    <span aria-hidden="true">-&gt;</span>
                  </Link>
                  <Link
                    href="/playground"
                    className="text-sm font-bold text-[#247A57] hover:text-[#133A2C]"
                  >
                    View AlgoVision Sandbox -&gt;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Column Dark Sage Feature Banner */}
        <section id="features" className="sf-sage-band scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center text-white">
              <span className="inline-block rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wide text-[#E8F5EF]">
                Built for Clarity &amp; Retention
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Master every subject with structured AI guidance
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {/* Feature Card 1 */}
              <div className="rounded-3xl border border-white/15 bg-[#133A2C]/85 p-7 text-white shadow-lg backdrop-blur-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#247A57] text-white">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect
                      x="3"
                      y="4"
                      width="18"
                      height="13"
                      rx="2.5"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M8 20H16M12 17V20M7 9H13M7 12.5H17"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <h3 className="mt-5 text-xl font-extrabold">
                  1. Interactive Whiteboard
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#D7E8E0]">
                  Step forward, backward, or reveal all cards across code
                  dry-runs, diagrams, formulas, and concept maps with clear
                  plain-English commentary.
                </p>
              </div>

              {/* Feature Card 2 */}
              <div className="rounded-3xl border border-white/15 bg-[#133A2C]/85 p-7 text-white shadow-lg backdrop-blur-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#247A57] text-white">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M14 3H7C5.9 3 5 3.9 5 5V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V8L14 3Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M14 3V8H19M9 13H15M9 16.5H13"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <h3 className="mt-5 text-xl font-extrabold">
                  2. Add Topic + Notes
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#D7E8E0]">
                  Paste your own class notes, equations, or syllabus topic to
                  spin up a tailored practice question, hidden solution key, and
                  initial Whiteboard breakdown.
                </p>
              </div>

              {/* Feature Card 3 */}
              <div className="rounded-3xl border border-white/15 bg-[#133A2C]/85 p-7 text-white shadow-lg backdrop-blur-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#247A57] text-white">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M17 2L21 6L17 10M3 11V9C3 7.34 4.34 6 6 6H21M7 22L3 18L7 14M21 13V15C21 16.66 19.66 18 18 18H3"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="mt-5 text-xl font-extrabold">
                  3. Similar Question Generator
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#D7E8E0]">
                  Reinforce patterns until they stick. Generate a brand-new
                  problem of matching difficulty and structure right beside your
                  current question.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4-Step Proven Framework Section */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-b border-[#D7E8E0] bg-[#F3F9F6] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-block rounded-full border border-[#D7E8E0] bg-white px-3.5 py-1 text-xs font-bold tracking-wide text-[#247A57]">
                Proven 4-Step Study Loop
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#14241E] sm:text-4xl">
                From confusion to mastery in four focused steps
              </h2>
            </div>

            <div className="mt-12 space-y-4">
              {FRAMEWORK_STEPS.map((item) => (
                <div
                  key={item.number}
                  className="sf-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7"
                >
                  <div className="flex items-start gap-4 sm:items-center">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#133A2C] text-base font-extrabold text-white">
                      {item.number}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-lg font-extrabold text-[#14241E]">
                          {item.title}
                        </h3>
                        <span className="rounded-full bg-[#E8F5EF] px-2.5 py-0.5 text-[11px] font-bold text-[#247A57]">
                          {item.badge}
                        </span>
                      </div>
                      <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#4B6158]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Student Voices / Subject Results Strip */}
        <section id="subjects" className="scroll-mt-20 bg-[#FFFFFF] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-block rounded-full bg-[#EDF6F2] px-3.5 py-1 text-xs font-bold tracking-wide text-[#247A57]">
                  Subject Results &amp; Student Voices
                </span>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#14241E] sm:text-4xl">
                  Built for STEM code traces &amp; Humanities deep-dives
                </h2>
              </div>
              <Link
                href="/study"
                className="text-sm font-bold text-[#247A57] hover:text-[#133A2C]"
              >
                Browse all 7+ subjects -&gt;
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SUBJECT_RESULTS.map((card) => (
                <article
                  key={card.title}
                  className={`flex flex-col justify-between rounded-3xl border p-6 shadow-xs transition-transform duration-200 hover:-translate-y-0.5 ${card.bgClass} ${card.borderClass}`}
                >
                  <div>
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-[11px] font-bold ${card.badgeClass}`}
                    >
                      {card.tag}
                    </span>
                    <h3 className="mt-4 text-xl font-extrabold text-[#14241E]">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wide text-[#247A57]">
                      {card.outcome}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#14241E]">
                      {card.quote}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#14241E]/10 pt-4 text-xs">
                    <span className="font-semibold text-[#4B6158]">
                      {card.student}
                    </span>
                    <Link
                      href="/study"
                      className="font-bold text-[#133A2C] hover:underline"
                    >
                      Practice -&gt;
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive FAQ Accordion */}
        <section
          id="faq"
          className="scroll-mt-20 border-t border-[#D7E8E0] bg-[#EDF6F2] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <span className="inline-block rounded-full border border-[#D7E8E0] bg-white px-3.5 py-1 text-xs font-bold tracking-wide text-[#247A57]">
                Common Questions
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#14241E] sm:text-4xl">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="mt-10 space-y-3">
              {FAQ_ITEMS.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={faq.question}
                    className="overflow-hidden rounded-2xl border border-[#D7E8E0] bg-white shadow-xs"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                    >
                      <span className="text-sm font-extrabold text-[#14241E] sm:text-base">
                        {faq.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EDF6F2] text-sm font-bold text-[#133A2C]"
                      >
                        {isOpen ? "-" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#D7E8E0]/80 px-5 py-4 text-sm leading-relaxed text-[#4B6158] sm:px-6">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Dark Forest Green Footer */}
      <footer className="bg-[#0F2E23] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          {/* Editorial Pre-Footer Callout */}
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/15 bg-[#133A2C] p-7 sm:flex-row sm:items-center sm:p-9">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Ready to learn step-by-step instead of guessing?
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#D7E8E0]">
                Open your Interactive Whiteboard &amp; 3-Hint Study Coach across
                7+ subjects or paste your own lecture notes.
              </p>
            </div>
            <Link
              href="/study"
              className="shrink-0 rounded-full bg-white px-6 py-3.5 text-sm font-extrabold text-[#133A2C] transition-colors hover:bg-[#E8F5EF]"
            >
              Start Studying Free -&gt;
            </Link>
          </div>

          {/* Footer Columns */}
          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-white/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2.5">
                <BrandLogoMark />
                <span className="text-lg font-extrabold tracking-tight">
                  StudyForge AI
                </span>
              </div>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#B9D3C7]">
                Socratic AI study coach paired with an Interactive Whiteboard,
                notes-grounded quiz generator, and a strict topic-focus
                guardrail.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#9CE2C3]">
                Platform
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-[#D7E8E0]">
                <li>
                  <a href="#features" className="hover:text-white">
                    Whiteboard &amp; Coach
                  </a>
                </li>
                <li>
                  <a href="#subjects" className="hover:text-white">
                    Subjects
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-white">
                    4-Step Framework
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#9CE2C3]">
                Account &amp; Workspace
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-[#D7E8E0]">
                <li>
                  <Link href="/study" className="hover:text-white">
                    Open Study Workspace
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white">
                    Log In
                  </Link>
                </li>
                <li>
                  <Link href="/playground" className="hover:text-white">
                    AlgoVision Playground
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#9AB8AA] sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} StudyForge AI. Built for active mastery.</span>
            <span>7+ Subjects · Interactive Whiteboard · 3-Hint Auto-Reveal</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
