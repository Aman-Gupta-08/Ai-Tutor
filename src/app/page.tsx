"use client";

import Link from "next/link";
import { type PointerEvent as ReactPointerEvent, useRef, useState } from "react";
import {
  BooksLightbulbIllustration,
  OwlBookIllustration,
  StudentDeskWhiteboardIllustration,
  StudyEngineDeskIllustration,
} from "@/components/LandingIllustrations";

type FeatureTabId =
  | "whiteboard"
  | "hints"
  | "notes"
  | "quiz"
  | "similar";

interface FeatureTabSpec {
  id: FeatureTabId;
  tabLabel: string;
  pill: string;
  headline: string;
  description: string;
  previewBadge: string;
  previewStatus: string;
  previewCodeOrDiagram: string;
  previewHighlightIndex?: number;
  previewNote: string;
}

interface DemoStep {
  step: number;
  low: number;
  mid: number;
  high: number;
  caption: string;
  coachPrompt: string;
}

interface FaqEntry {
  question: string;
  answer: string;
}

interface TestimonialEntry {
  quote: string;
  author: string;
}

const DEMO_ARRAY: readonly number[] = [3, 8, 12, 17, 23, 31, 38, 42];

const DEMO_STEPS: readonly DemoStep[] = [
  {
    step: 1,
    low: 0,
    mid: 3,
    high: 7,
    caption: "Step 1 of 4: Initialize bounds low = 0, high = 7 -> inspect mid = 3 (17 < 38).",
    coachPrompt:
      "Since nums[3] = 17 is smaller than target 38, which half can we safely eliminate?",
  },
  {
    step: 2,
    low: 4,
    mid: 4,
    high: 7,
    caption:
      "Step 2 of 4: Compare nums[mid] = 23 < target 38 -> eliminate left half to shift right.",
    coachPrompt:
      "Since 23 < 38, should you update low = mid + 1 or high = mid - 1 next?",
  },
  {
    step: 3,
    low: 5,
    mid: 6,
    high: 7,
    caption: "Step 3 of 4: Narrow window to [31, 38, 42] -> inspect mid = 6 (nums[6] = 38).",
    coachPrompt:
      "We landed directly on index 6 where nums[6] === 38. What index should your function return?",
  },
  {
    step: 4,
    low: 6,
    mid: 6,
    high: 6,
    caption: "Step 4 of 4: Target 38 matched at index 6 in O(log n) steps — Mastery complete.",
    coachPrompt:
      "Great job! Ready to test a related problem like First/Last Occurrence of target?",
  },
];

const FEATURE_TABS: readonly FeatureTabSpec[] = [
  {
    id: "whiteboard",
    tabLabel: "Interactive Whiteboard",
    pill: "Interactive Whiteboard",
    headline: "See every step unfold visually",
    description:
      "Watch algorithms, equations, and diagrams trace onto a live canvas as you step forward—while your Socratic coach checks your intuition.",
    previewBadge: "Step 2 of 4 · Pointer Trace",
    previewStatus: "Live Canvas",
    previewCodeOrDiagram:
      "low = 4, mid = 4 (val = 23) < target 38 => shift right\n[31, 38, 42]  |  new mid = 6 -> match!",
    previewNote: "Graph-paper step traces across DSA, Math, Physics, Chem & Bio.",
  },
  {
    id: "hints",
    tabLabel: "3-Hint Solver",
    pill: "3-Hint Mastery Solver",
    headline: "Guided nudges before auto-reveal",
    description:
      "Submit your reasoning or code snippet first. Earn up to 3 progressive hints tailored to your mistake before the full worked solution reveals on the Whiteboard.",
    previewBadge: "Hint 2 of 3 · Socratic Nudge",
    previewStatus: "Guardrail On",
    previewCodeOrDiagram:
      "Hint 1: Identify which half is already smaller than target.\nHint 2: Avoid infinite loops by advancing past mid (low = mid + 1).",
    previewNote: "Hint 3 automatically unlocks the full worked Whiteboard breakdown.",
  },
  {
    id: "notes",
    tabLabel: "Add Topic + Notes",
    pill: "Custom Notes Grounding",
    headline: "Turn lecture notes into active practice",
    description:
      "Paste any syllabus outline, theorem proof, or code notes. StudyForge builds a starter practice problem, hidden answer key, and visual steps from your material.",
    previewBadge: "Custom Topic Built",
    previewStatus: "Ready in Seconds",
    previewCodeOrDiagram:
      "Input: Lecture 04 — Stack LIFO Bracket Matching\nOutput: Starter Trace Question + 3 Whiteboard Visual Steps",
    previewNote: "Collapsible 'My Topic Notes' drawer stays synced beside every problem.",
  },
  {
    id: "quiz",
    tabLabel: "Quiz Me",
    pill: "On-Demand Recall",
    headline: "Test mastery with fresh exam problems",
    description:
      "Click Quiz Me anytime to generate a brand-new conceptual or coding question calibrated to your active subject and notes—never repetitive filler.",
    previewBadge: "Active Recall · Quiz Prompt",
    previewStatus: "GroqCloud Powered",
    previewCodeOrDiagram:
      "Challenge: Trace stack push/pop states on \"{[()]}\" in O(n) time,\nand prove why \"([)]\" returns false at index 2.",
    previewNote: "Supports multi-line code and quick-insert variable tokens.",
  },
  {
    id: "similar",
    tabLabel: "Similar Questions",
    pill: "Pattern Transfer",
    headline: "Lock in concepts with parallel problems",
    description:
      "Finished a question or want another angle? Generate a related problem testing the exact same underlying concept at the click of a button.",
    previewBadge: "Pattern Variant Generated",
    previewStatus: "Same Difficulty",
    previewCodeOrDiagram:
      "Solved: Standard Binary Search -> Next: Find First Occurrence of target\nInvariant: Keep ans = mid and shrink right bound (high = mid - 1).",
    previewNote: "Ensures true transfer instead of memorizing one problem.",
  },
];

const ENGINE_SUBJECTS: readonly string[] = [
  "DSA & Coding",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
  "Geography",
  "Custom Notes",
];

const FAQ_ENTRIES: readonly FaqEntry[] = [
  {
    question: "What file types work with Add Topic + Notes?",
    answer:
      "Upload PDFs, text excerpts, or pasted markdown notes so StudyForge AI grounds every whiteboard diagram and practice question in your syllabus.",
  },
  {
    question: "How does the 3-Hint Mastery Loop guide learning?",
    answer:
      "Whenever an answer needs correction, your Socratic Coach gives Hint 1, Hint 2, and finally unlocks Hint 3 with a full step-by-step Auto-Reveal solution directly on the Interactive Whiteboard.",
  },
  {
    question: "Can I use StudyForge AI for any subject?",
    answer:
      "Yes. Built-in presets cover DSA & Coding, Mathematics, Physics, Chemistry, Biology, History, and Geography, plus you can paste custom notes for any topic.",
  },
  {
    question: "How does the Similar Questions generator work?",
    answer:
      "With one click, StudyForge inspects your active question and generates a fresh variant testing the exact same core rule or algorithm pattern.",
  },
];

const TESTIMONIALS: readonly TestimonialEntry[] = [
  {
    quote:
      "\"I went from struggling on algorithms to tracing binary search and graphs confidently on exam day.\"",
    author: "Maya Patel · Computer Science",
  },
  {
    quote:
      "\"The 3-hint loop gave me the nudge I needed instead of spoiling the answer—things finally clicked in Organic Chemistry.\"",
    author: "Daniel Kim · Pre-Med Biology",
  },
  {
    quote:
      "\"Uploading my lecture notes and seeing them on the whiteboard cut my test prep time in half.\"",
    author: "Elena Rivera · Mechanical Engineering",
  },
];

export default function EditorialLandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoStepIdx, setDemoStepIdx] = useState(1);
  const [activeFeatureTab, setActiveFeatureTab] =
    useState<FeatureTabId>("whiteboard");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const [heroTilts, setHeroTilts] = useState<[number, number, number]>([0, 0, 0]);

  const currentDemoStep = DEMO_STEPS[demoStepIdx] ?? DEMO_STEPS[1];
  const currentFeature =
    FEATURE_TABS.find((t) => t.id === activeFeatureTab) ?? FEATURE_TABS[0];

  function handleHeroPointerMove(event: ReactPointerEvent<HTMLElement>) {
    const section = heroSectionRef.current;
    if (!section) {
      return;
    }
    const rect = section.getBoundingClientRect();
    const relX = event.clientX - rect.left;
    const relY = event.clientY - rect.top;

    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = "1";
      spotlightRef.current.style.transform = `translate3d(${relX}px, ${relY}px, 0) translate3d(-50%, -50%, 0)`;
    }

    const normX = (relX / Math.max(1, rect.width) - 0.5) * 2;
    setHeroTilts([normX * -4, normX * 2, normX * 4]);
  }

  function handleHeroPointerLeave() {
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = "0";
    }
    setHeroTilts([0, 0, 0]);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F9F6] text-[#101E1A]">
      {/* Top Announcement Bar */}
      <div className="border-b border-[#D7E8E0] bg-[#D0FAE5] px-6 py-2 text-center text-[#133A2C]">
        <a
          href="#demo"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold hover:underline"
        >
          <span>
            StudyForge AI 2.0 is live — Try the Interactive Whiteboard &amp;
            3-Hint Solver
          </span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#D7E8E0] bg-[#F3F9F6]/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-6 px-6">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-[#247A57] focus-visible:outline-none"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#133A2C] text-white">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="3"
                  y="4"
                  width="18"
                  height="14"
                  rx="3"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M7 13L10.5 9.5L13.5 12.5L17 8.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 21H16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="text-base font-bold whitespace-nowrap text-[#101E1A] sm:text-xl">
              StudyForge AI
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-8 md:flex"
          >
            <a
              href="#features"
              className="text-[15px] font-semibold text-[#3B4A44] transition-colors hover:text-[#133A2C]"
            >
              Features
            </a>
            <a
              href="#research"
              className="text-[15px] font-semibold text-[#3B4A44] transition-colors hover:text-[#133A2C]"
            >
              Results
            </a>
            <a
              href="#faq"
              className="text-[15px] font-semibold text-[#3B4A44] transition-colors hover:text-[#133A2C]"
            >
              FAQ
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <Link
              href="/login"
              className="hidden px-2.5 py-2 text-[15px] font-semibold text-[#101E1A] hover:text-[#247A57] sm:inline-flex"
            >
              Log In
            </Link>
            <Link
              href="/study"
              className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#133A2C] px-6 py-3 text-[15px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#247A57] focus-visible:ring-2 focus-visible:ring-[#247A57] focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Start for Free
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D7E8E0] bg-white text-[#101E1A] md:hidden"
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
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#D7E8E0] bg-white px-6 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-semibold text-[#3B4A44]">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-[#133A2C]"
              >
                Features
              </a>
              <a
                href="#research"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-[#133A2C]"
              >
                Results
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-[#133A2C]"
              >
                FAQ
              </a>
              <div className="mt-1 flex gap-2 border-t border-[#D7E8E0] pt-3">
                <Link
                  href="/login"
                  className="flex-1 rounded-full border border-[#D7E8E0] bg-[#F3F9F6] px-4 py-2.5 text-center text-sm font-semibold text-[#101E1A]"
                >
                  Log In
                </Link>
                <Link
                  href="/study"
                  className="flex-1 rounded-full bg-[#133A2C] px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Start for Free
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* 1. Centered Editorial Hero */}
        <section
          ref={heroSectionRef}
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
          className="relative overflow-hidden border-b border-[#D7E8E0] bg-[#F3F9F6] pt-14 pb-14 sm:pt-16"
        >
          <div
            ref={spotlightRef}
            className="cursor-spotlight"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-6 px-6 text-center">
            <span className="animate-hero-in inline-flex items-center gap-2 rounded-full border border-[#D7E8E0] bg-[#D0FAE5] px-4 py-1.5 text-[13px] font-semibold text-[#133A2C]">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="text-[#247A57]"
              >
                <path
                  d="M12 3L14.2 8.8L20 11L14.2 13.2L12 19L9.8 13.2L4 11L9.8 8.8L12 3Z"
                  fill="currentColor"
                />
              </svg>
              <span>7+ Core Subjects · 3-Hint Mastery</span>
            </span>

            <h1 className="animate-hero-in animate-hero-delay-1 max-w-2xl text-[34px] leading-[1.15] font-extrabold tracking-tight text-[#101E1A] sm:text-[52px] sm:leading-[60px] sm:tracking-[-1.2px]">
              Learning that <em className="italic text-[#247A57]">adapts to</em>{" "}
              every step
            </h1>

            <p className="animate-hero-in animate-hero-delay-2 max-w-xl text-base leading-7 text-[#3B4A44] sm:text-[18px]">
              Upload your lecture notes, explore visual whiteboard explanations,
              and master tough problems with our 3-hint Socratic tutor.
            </p>

            <div className="animate-hero-in animate-hero-delay-3 pt-1">
              <Link
                href="/study"
                className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#133A2C] px-7 py-3.5 text-[15px] font-semibold whitespace-nowrap text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#247A57] focus-visible:ring-2 focus-visible:ring-[#247A57] focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Try for Free
              </Link>
            </div>

            {/* 3-Card Minimalist Editorial Illustration Strip */}
            <div className="animate-hero-in animate-hero-delay-4 grid w-full max-w-4xl grid-cols-1 items-center gap-6 pt-4 sm:grid-cols-3">
              <div
                style={{
                  transform: `translate3d(${heroTilts[0]}px, 0, 0)`,
                }}
                className="parallax-card animate-float-slow flex items-center justify-center rounded-2xl border border-[#D7E8E0] bg-white p-4 hover:shadow-md"
              >
                <OwlBookIllustration />
              </div>

              <div
                style={{
                  transform: `translate3d(${heroTilts[1]}px, 0, 0)`,
                }}
                className="parallax-card animate-float-mid flex items-center justify-center rounded-2xl border border-[#D7E8E0] bg-white p-4 hover:shadow-md"
              >
                <StudentDeskWhiteboardIllustration />
              </div>

              <div
                style={{
                  transform: `translate3d(${heroTilts[2]}px, 0, 0)`,
                }}
                className="parallax-card animate-float-late flex items-center justify-center rounded-2xl border border-[#D7E8E0] bg-white p-4 hover:shadow-md"
              >
                <BooksLightbulbIllustration />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Credibility & 3-Stat Row */}
        <section className="border-b border-[#D7E8E0] bg-white py-14 sm:py-16">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-[28px] leading-[1.2] font-bold tracking-tight text-[#101E1A] sm:text-[34px]">
                The trusted AI whiteboard for students
              </h2>
              <p className="mt-3 text-[15px] leading-6 text-[#3B4A44]">
                Built for active problem-solving across STEM and humanities —
                never passive answer dumping.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
              <div className="rounded-2xl border border-[#C5E3D4] bg-[#D0FAE5]/70 p-6">
                <div className="text-3xl font-extrabold tracking-tight text-[#133A2C]">
                  7+
                </div>
                <p className="mt-2 text-xs leading-relaxed font-medium text-[#101E1A]">
                  Core subjects across DSA, Math &amp; Biology
                </p>
              </div>

              <div className="rounded-2xl bg-[#133A2C] p-6 text-white shadow-sm">
                <div className="text-3xl font-extrabold tracking-tight text-[#D0FAE5]">
                  92%
                </div>
                <p className="mt-2 text-xs leading-relaxed font-medium text-[#EDF6F2]">
                  of regular learners reported deeper topic mastery
                </p>
              </div>

              <div className="rounded-2xl border border-[#D7E8E0] bg-[#F3F9F6] p-6">
                <div className="text-3xl font-extrabold tracking-tight text-[#133A2C]">
                  3-Hint
                </div>
                <p className="mt-2 text-xs leading-relaxed font-medium text-[#3B4A44]">
                  Socratic loop before full solution reveal
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Centered Live Preview Card ("Start really learning in seconds") */}
        <section id="demo" className="scroll-mt-24 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-6 text-center">
            <h2 className="text-[28px] leading-tight font-bold tracking-tight text-[#101E1A] sm:text-[38px]">
              Start <em className="italic text-[#247A57]">really</em> learning in
              seconds
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[15px] leading-6 text-[#3B4A44]">
              Stop fighting your notes. Understand them. See how StudyForge AI
              transforms your course materials into interactive live whiteboard
              walkthroughs.
            </p>

            {/* Mint Outer Workspace Frame */}
            <div className="mt-10 rounded-3xl border border-[#D7E8E0] bg-[#EDF6F2] p-4 text-left sm:p-6">
              <div className="grid grid-cols-1 items-center gap-5 rounded-2xl border border-[#D7E8E0] bg-white p-5 shadow-xs lg:grid-cols-12">
                {/* Left: Live Interactive Array Tiles */}
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D0FAE5] px-3 py-1 text-[11px] font-bold text-[#133A2C]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#247A57]" />
                      Active Whiteboard Preview
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#3B4A44]">
                      Step {currentDemoStep.step} of 4 · Binary Search
                    </span>
                  </div>

                  {/* Stepper Pills */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {DEMO_STEPS.map((s, idx) => (
                      <button
                        key={s.step}
                        type="button"
                        onClick={() => setDemoStepIdx(idx)}
                        className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition ${
                          demoStepIdx === idx
                            ? "bg-[#133A2C] text-white"
                            : "border border-[#D7E8E0] bg-[#F3F9F6] text-[#3B4A44] hover:bg-[#EDF6F2]"
                        }`}
                      >
                        Step {s.step}
                      </button>
                    ))}
                  </div>

                  {/* Array Boxes */}
                  <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8">
                    {DEMO_ARRAY.map((val, idx) => {
                      const isMid = idx === currentDemoStep.mid;
                      const isOutOfBounds =
                        idx < currentDemoStep.low || idx > currentDemoStep.high;

                      return (
                        <div
                          key={idx}
                          className={`flex h-11 items-center justify-center rounded-xl border-2 font-mono text-sm font-extrabold transition-all ${
                            isMid
                              ? "border-[#247A57] bg-[#D0FAE5] text-[#133A2C] ring-2 ring-[#247A57]/25"
                              : isOutOfBounds
                                ? "border-[#D7E8E0] bg-[#F3F9F6] text-[#3B4A44] opacity-40"
                                : "border-[#D7E8E0] bg-white text-[#101E1A]"
                          }`}
                        >
                          {val}
                        </div>
                      );
                    })}
                  </div>

                  <p className="mt-3 font-mono text-xs leading-relaxed text-[#3B4A44]">
                    {currentDemoStep.caption}
                  </p>
                </div>

                {/* Right: Dark Forest Socratic Coach Card */}
                <div className="rounded-2xl bg-[#133A2C] p-5 text-white lg:col-span-5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#247A57] text-[11px] font-bold text-[#D0FAE5]">
                      ?
                    </span>
                    <span className="text-xs font-bold tracking-wide text-[#D0FAE5]">
                      Socratic Coach
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#EDF6F2]">
                    {currentDemoStep.coachPrompt}
                  </p>

                  <Link
                    href="/study"
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-extrabold text-[#133A2C] transition hover:bg-[#D0FAE5]"
                  >
                    <span aria-hidden="true">▶</span>
                    <span>Open Live Whiteboard</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Interactive Features Tabbed Showcase */}
        <section
          id="features"
          className="scroll-mt-24 border-t border-[#D7E8E0] bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="text-xs font-bold tracking-wider text-[#247A57] uppercase">
                  Features
                </span>
                <h2 className="mt-2 text-[28px] leading-tight font-bold tracking-tight text-[#101E1A] sm:text-[36px]">
                  <em className="italic text-[#247A57]">Personalized</em>{" "}
                  tutoring, totally redefined
                </h2>
              </div>
              <p className="text-[15px] leading-6 text-[#3B4A44] lg:col-span-6">
                Upload your course materials and get interactive whiteboard
                explanations, 3-hint guided coaching, and targeted practice sets.
              </p>
            </div>

            {/* Feature Tabs Strip */}
            <div
              role="tablist"
              aria-label="StudyForge AI Core Features"
              className="mt-8 flex flex-wrap gap-2"
            >
              {FEATURE_TABS.map((tab) => {
                const isActive = tab.id === activeFeatureTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFeatureTab(tab.id)}
                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition ${
                      isActive
                        ? "bg-[#133A2C] text-white"
                        : "border border-[#D7E8E0] bg-white text-[#101E1A] hover:bg-[#EDF6F2]"
                    }`}
                  >
                    {tab.tabLabel}
                  </button>
                );
              })}
            </div>

            {/* Active Feature Showcase Card */}
            <div className="mt-6 grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#D7E8E0] bg-[#D0FAE5]/55 p-6 sm:p-9 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="inline-block rounded-full border border-[#C5E3D4] bg-white px-3 py-1 text-[11px] font-bold text-[#247A57]">
                  {currentFeature.pill}
                </span>
                <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#101E1A]">
                  {currentFeature.headline}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#3B4A44]">
                  {currentFeature.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/study"
                    className="inline-flex items-center justify-center rounded-full bg-[#133A2C] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#247A57]"
                  >
                    Get Started
                  </Link>
                  <a
                    href="#research"
                    className="inline-flex items-center justify-center rounded-full border border-[#D7E8E0] bg-white px-5 py-2.5 text-xs font-bold text-[#101E1A] transition hover:bg-[#EDF6F2]"
                  >
                    Learn More
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-[#D7E8E0] bg-white p-5 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D7E8E0]/80 pb-3">
                    <span className="font-mono text-xs font-bold text-[#101E1A]">
                      {currentFeature.previewBadge}
                    </span>
                    <span className="rounded-full bg-[#EDF6F2] px-2.5 py-0.5 text-[11px] font-bold text-[#247A57]">
                      {currentFeature.previewStatus}
                    </span>
                  </div>

                  <pre className="mt-4 overflow-x-auto rounded-xl border border-[#D7E8E0] bg-[#F3F9F6] p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#133A2C]">
                    {currentFeature.previewCodeOrDiagram}
                  </pre>

                  <p className="mt-3 text-xs font-medium text-[#3B4A44]">
                    {currentFeature.previewNote}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Dark Forest Emerald Research / Results Banner */}
        <section
          id="research"
          className="scroll-mt-24 bg-[#133A2C] py-16 text-white sm:py-20"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold tracking-wider text-[#C2ECD7] uppercase">
                Research
              </span>
              <h2 className="mt-3 text-[30px] leading-tight font-bold tracking-tight sm:text-[38px]">
                Finals season put us to the test. We passed.
              </h2>
              <div className="mt-6">
                <Link
                  href="/study"
                  className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-xs font-extrabold text-[#133A2C] transition hover:bg-[#D0FAE5]"
                >
                  Explore Results
                </Link>
              </div>
            </div>

            <div className="divide-y divide-white/15 lg:col-span-7">
              <div className="flex items-center gap-5 py-5 first:pt-0">
                <div className="w-24 shrink-0 text-4xl font-extrabold tracking-tight text-white">
                  92%
                </div>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0 text-[#C2ECD7]"
                >
                  <path
                    d="M3 17L9 11L13 15L21 7M21 7H15M21 7V13"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <p className="text-sm text-[#EDF6F2]">
                  of regular active users reported grade improvements
                </p>
              </div>

              <div className="flex items-center gap-5 py-5">
                <div className="w-24 shrink-0 text-4xl font-extrabold tracking-tight text-white">
                  85%
                </div>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0 text-[#C2ECD7]"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M8.5 12.2L10.8 14.5L15.5 9.5"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <p className="text-sm text-[#EDF6F2]">
                  solved follow-up practice questions without hints
                </p>
              </div>

              <div className="flex items-center gap-5 py-5 last:pb-0">
                <div className="w-24 shrink-0 text-4xl font-extrabold tracking-tight text-white">
                  30%
                </div>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0 text-[#C2ECD7]"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M12 7V12L15 14"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
                <p className="text-sm text-[#EDF6F2]">
                  reduction in average exam prep time reported
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Soft Mint "Introducing: The Socratic Whiteboard Engine" */}
        <section className="border-y border-[#D7E8E0] bg-[#D0FAE5]/70 py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="text-xs font-bold tracking-wider text-[#247A57] uppercase">
                Introducing
              </span>
              <h2 className="mt-2 text-[28px] leading-tight font-bold tracking-tight text-[#101E1A] sm:text-[36px]">
                The Socratic Whiteboard Engine
              </h2>
              <p className="mt-3 max-w-lg text-[15px] leading-6 text-[#3B4A44]">
                A self-paced reasoning engine that pairs your uploaded lecture
                notes with live whiteboard diagrams and 3 progressive hints
                tailored to every subject.
              </p>

              <div className="mt-6">
                <Link
                  href="/study"
                  className="inline-flex items-center justify-center rounded-full bg-[#133A2C] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#247A57]"
                >
                  Try the Engine Free
                </Link>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
              <StudyEngineDeskIllustration />

              <div className="flex flex-wrap gap-2">
                {ENGINE_SUBJECTS.map((subj) => (
                  <Link
                    key={subj}
                    href={
                      subj === "Custom Notes"
                        ? "/study"
                        : `/study?subject=${encodeURIComponent(subj)}`
                    }
                    className="rounded-lg border border-[#D7E8E0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#101E1A] transition hover:border-[#247A57] hover:bg-[#EDF6F2]"
                  >
                    {subj}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. Split FAQ Section */}
        <section id="faq" className="scroll-mt-24 bg-white py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-[28px] leading-tight font-bold tracking-tight text-[#101E1A] sm:text-[36px]">
                Frequently asked questions
              </h2>
              <p className="mt-3 max-w-sm text-[15px] leading-6 text-[#3B4A44]">
                Every question has a clear answer. Still have questions? Open
                the live workspace to try any subject right now.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/study"
                  className="inline-flex items-center justify-center rounded-full bg-[#133A2C] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#247A57]"
                >
                  Start Learning
                </Link>
                <a
                  href="#demo"
                  className="inline-flex items-center justify-center rounded-full border border-[#D7E8E0] bg-white px-5 py-2.5 text-xs font-bold text-[#101E1A] transition hover:bg-[#EDF6F2]"
                >
                  View Demo
                </a>
              </div>
            </div>

            <div id="faq-list" className="space-y-3 lg:col-span-7">
              {FAQ_ENTRIES.map((faq, index) => {
                const isOpen = openFaqIdx === index;
                return (
                  <div
                    key={faq.question}
                    className="overflow-hidden rounded-2xl border border-[#D7E8E0] bg-white"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? null : index)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="text-sm font-bold text-[#101E1A] sm:text-[15px]">
                        {faq.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`text-sm font-bold text-[#3B4A44] transition-transform duration-150 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      >
                        ▾
                      </span>
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#D7E8E0]/80 bg-[#F3F9F6] px-5 py-4 text-xs leading-relaxed text-[#3B4A44] sm:text-sm">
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

      {/* 8. Deep Forest Emerald Testimonials + Pre-Footer CTA + Footer */}
      <footer className="bg-[#0F2E23] text-white">
        <div className="mx-auto max-w-6xl px-6 pt-16 pb-12 sm:pt-20">
          <span className="text-xs font-bold tracking-wider text-[#A6D0BC] uppercase">
            Testimonials
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Helping students achieve more.
          </h2>

          {/* 3 Dark Sage Testimonial Cards */}
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.author}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#284E3F] p-6"
              >
                <p className="text-sm leading-relaxed text-[#EDF6F2]">
                  {item.quote}
                </p>
                <footer className="mt-5 text-xs font-semibold text-[#C2ECD7]">
                  {item.author}
                </footer>
              </blockquote>
            ))}
          </div>

          {/* Pre-Footer Callout Row */}
          <div className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-white/15 pt-10 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-xl font-bold text-white sm:text-2xl">
                Ready to transform how you study?
              </h3>
              <p className="mt-1.5 text-sm text-[#A6D0BC]">
                Start studying free with Interactive Whiteboard and Socratic
                Coach.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/study"
                className="rounded-full bg-white px-6 py-3 text-xs font-extrabold text-[#133A2C] transition hover:bg-[#D0FAE5]"
              >
                Try for Free
              </Link>
              <Link
                href="/login"
                className="rounded-full border border-white/25 bg-transparent px-6 py-3 text-xs font-bold text-white transition hover:bg-white/10"
              >
                Log In
              </Link>
            </div>
          </div>

          {/* Bottom Copyright & Legal Bar */}
          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#A6D0BC] sm:flex-row sm:items-center">
            <span className="font-bold text-white">StudyForge AI</span>
            <span>
              © {new Date().getFullYear()} StudyForge AI. All rights reserved.
            </span>
            <div className="flex items-center gap-6">
              <a href="#features" className="hover:text-white">
                Features
              </a>
              <a href="#faq" className="hover:text-white">
                FAQ
              </a>
              <Link href="/login" className="hover:text-white">
                Log In
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
