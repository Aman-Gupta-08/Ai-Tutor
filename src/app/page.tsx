"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { StudyCrewAvatar } from "@/components/PocketTutorWidget";
import { STUDY_CREW, type StudyCrewId } from "@/lib/studyCrew";
import {
  buildCustomSubjectCard,
  SUBJECT_DOMAINS,
  SUBJECT_PRESETS,
} from "@/lib/subjects";
import type { ConceptCardData, SubjectDomain } from "@/lib/types";

const SUBJECT_FILTER_PILLS: readonly Exclude<SubjectDomain, "Custom Notes">[] =
  [
    "DSA & Coding",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "History",
    "Geography",
  ];

const CUSTOM_TOPIC_STORAGE_KEY = "ai_tutor_custom_topic";

type DemoSceneKey = "binary_search" | "physics" | "custom_notes";

interface DemoChatLine {
  speaker: "learner" | StudyCrewId;
  label: string;
  badge?: string;
  text: string;
}

interface DemoScene {
  key: DemoSceneKey;
  tabLabel: string;
  title: string;
  subject: SubjectDomain;
  href: string;
  isCustomTrigger?: boolean;
  lines: readonly DemoChatLine[];
}

const DEMO_SCENES: readonly DemoScene[] = [
  {
    key: "binary_search",
    tabLabel: "Binary Search Trace",
    title: "Binary Search on [3, 8, 12, 17, 23, 31, 38, 42, 56] · Target 31",
    subject: "DSA & Coding",
    href: "/playground?subject=DSA%20%26%20Coding",
    lines: [
      {
        speaker: "learner",
        label: "Learner · Turn 1",
        text: "I'll start at index 0 and check every number one by one until 31.",
      },
      {
        speaker: "mochi",
        label: "Mochi",
        badge: "Hint 1 of 2",
        text: "Since the array is sorted, avoid linear scans! Set low = 0 and high = 8. What first mid index does Math.floor((low + high) / 2) give?",
      },
      {
        speaker: "learner",
        label: "Learner · Turn 2",
        text: "mid = 4 so array[4] = 23. Since 31 > 23, low = 5, mid = 6 (38 > 31 -> high = 5), then mid = 5 finds 31 in 3 checks!",
      },
      {
        speaker: "pixel",
        label: "Pixel",
        badge: "Visual Trace Unlocked",
        text: "Spot on! Playback unlocked: pointers trace mid = 4 → 6 → 5.",
      },
      {
        speaker: "nimbus",
        label: "Nimbus",
        badge: "Developing",
        text: "Summary issued: You mastered boundary halving after 1 hint. Next: trace a missing target like 25!",
      },
    ],
  },
  {
    key: "physics",
    tabLabel: "Physics Kinematics",
    title: "Newton's Second Law · 5 kg Box, 30 N Push, 10 N Friction",
    subject: "Physics",
    href: "/playground?subject=Physics",
    lines: [
      {
        speaker: "learner",
        label: "Learner · Turn 1",
        text: "Acceleration is 30 / 5 = 6 m/s^2, right?",
      },
      {
        speaker: "jelly",
        label: "Jelly",
        badge: "Hint 1 of 2",
        text: "Careful—you skipped an opposing force! Before dividing by mass, find F_net = F_applied - F_friction.",
      },
      {
        speaker: "learner",
        label: "Learner · Turn 2",
        text: "Oh! F_net = 30 - 10 = 20 N, so a = 20 / 5 = 4 m/s^2, and after 4 s v = 16 m/s.",
      },
      {
        speaker: "pixel",
        label: "Pixel",
        badge: "Equation Steps Ready",
        text: "3-step equation playback unlocked: F_net = 20 N → a = 4 m/s^2 → v = 16 m/s.",
      },
    ],
  },
  {
    key: "custom_notes",
    tabLabel: "Custom Notes",
    title: "Pasted Notes · Java Servlets (ServletConfig vs ServletContext)",
    subject: "Custom Notes",
    href: "/playground?custom=1",
    isCustomTrigger: true,
    lines: [
      {
        speaker: "learner",
        label: "Learner · Turn 1",
        text: "Tell me a joke first! Also what does ServletConfig do?",
      },
      {
        speaker: "nimbus",
        label: "Nimbus",
        badge: "Study Focus Redirect",
        text: "Please stay focused on your study work! Let's get back to the question. (Turn 1 used, 0 hints spent.)",
      },
      {
        speaker: "learner",
        label: "Learner · Turn 2",
        text: "Got it—ServletConfig is per-servlet (<init-param>), while ServletContext is shared app-wide (<context-param>), so another servlet gets null for AuthServlet's param.",
      },
      {
        speaker: "mochi",
        label: "Mochi",
        badge: "Demonstrated Understanding",
        text: "Zero hints needed! You nailed scope isolation and deployment tags cleanly.",
      },
    ],
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Paste Notes or Pick a Subject",
    description:
      "Start with Binary Search, pick from 8 STEM & Humanities presets, or paste your own lecture notes to generate a custom study card.",
    accent: "bg-[#FFF1EC] text-[#C84B2C] border-[#FFD5C8]",
    crewId: "pixel" as StudyCrewId,
  },
  {
    step: "02",
    title: "Solve in 3 Socratic Turns (Max 2 Hints)",
    description:
      "Mochi and Jelly diagnose your reasoning against atomic checkpoints—nudging with Hint 1 & Hint 2 without ever spoiling the answer.",
    accent: "bg-violet-50 text-violet-700 border-violet-200",
    crewId: "jelly" as StudyCrewId,
  },
  {
    step: "03",
    title: "Unlock Visual Playback & Summary",
    description:
      "Complete your run (or click Show Solution) to unlock AlgoVision step-by-step playback and receive an evidence-based Understanding Summary.",
    accent: "bg-emerald-50 text-emerald-700 border-emerald-200",
    crewId: "nimbus" as StudyCrewId,
  },
] as const;

const SUBJECT_BADGE_COLORS: Record<string, string> = {
  "DSA & Coding": "bg-[#FFF1EC] text-[#C84B2C]",
  Mathematics: "bg-violet-100 text-violet-800",
  Physics: "bg-blue-100 text-blue-800",
  Chemistry: "bg-teal-100 text-teal-800",
  Biology: "bg-emerald-100 text-emerald-800",
  History: "bg-amber-100 text-amber-900",
  Geography: "bg-sky-100 text-sky-800",
  "Custom Notes": "bg-slate-100 text-slate-800",
};

interface GenerateTopicApiResponse {
  success: boolean;
  data?: { studyTopic: ConceptCardData };
  error?: { code?: string; message?: string };
}

export default function TinycrewHomePage() {
  const router = useRouter();
  const [activeSceneKey, setActiveSceneKey] =
    useState<DemoSceneKey>("binary_search");
  const [visibleLinesCount, setVisibleLinesCount] = useState(5);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Custom Topic Generator Modal state
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customSubject, setCustomSubject] =
    useState<SubjectDomain>("Custom Notes");
  const [customTitle, setCustomTitle] = useState("");
  const [customInput, setCustomInput] = useState("");
  const [manualQuestion, setManualQuestion] = useState("");
  const [isGeneratingTopic, setIsGeneratingTopic] = useState(false);
  const [customModalError, setCustomModalError] = useState<string | null>(null);

  const activeScene =
    DEMO_SCENES.find((s) => s.key === activeSceneKey) ?? DEMO_SCENES[0];

  // Subtle step-by-step chat reveal when switching demo scene tabs
  useEffect(() => {
    setVisibleLinesCount(1);
    const timer = setInterval(() => {
      setVisibleLinesCount((prev) => {
        if (prev >= activeScene.lines.length) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 450);

    return () => clearInterval(timer);
  }, [activeSceneKey, activeScene.lines.length]);

  function launchPlaygroundWithCard(card: ConceptCardData) {
    try {
      window.sessionStorage.setItem(
        CUSTOM_TOPIC_STORAGE_KEY,
        JSON.stringify(card)
      );
    } catch {
      // Ignore storage failures
    }
    setIsCustomModalOpen(false);
    router.push("/playground?custom=1");
  }

  async function handleGenerateCustomTopic() {
    if (!customInput.trim()) {
      setCustomModalError(
        "Please paste study notes, a problem, equation, code snippet, or historical event."
      );
      return;
    }

    setIsGeneratingTopic(true);
    setCustomModalError(null);

    try {
      const response = await fetch("/api/generate-topic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: customSubject,
          customInput: customTitle.trim()
            ? `Topic: ${customTitle.trim()}\n\n${customInput.trim()}`
            : customInput.trim(),
        }),
      });

      const payload = (await response.json()) as GenerateTopicApiResponse;
      if (!response.ok || !payload.success || !payload.data?.studyTopic) {
        setCustomModalError(
          payload.error?.message ||
            "Could not generate a Study Card automatically. You can enter a practice question manually below."
        );
        return;
      }

      launchPlaygroundWithCard(payload.data.studyTopic);
    } catch {
      setCustomModalError(
        "Network error reaching /api/generate-topic. You can still apply notes manually below."
      );
    } finally {
      setIsGeneratingTopic(false);
    }
  }

  function handleApplyManualCustomTopic() {
    if (!customInput.trim()) {
      setCustomModalError("Please paste your study notes.");
      return;
    }
    if (!manualQuestion.trim()) {
      setCustomModalError(
        "Please enter a practice question for manual mode, or click 'Generate & Launch Study Session'."
      );
      return;
    }

    const card = buildCustomSubjectCard({
      title: customTitle,
      notes: customInput,
      practiceQuestion: manualQuestion,
      subject: customSubject,
    });
    launchPlaygroundWithCard(card);
  }

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#111827]">
      {/* 1. Clean Floating Top Navbar */}
      <div className="sticky top-3 z-30 px-4 pt-3 sm:px-6 lg:px-8">
        <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border border-[#E5E7EB] bg-white/95 px-4 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.04)] backdrop-blur-md sm:px-6">
          <Link
            href="/"
            className="flex min-h-12 items-center gap-2.5 rounded-full pr-2"
          >
            <StudyCrewAvatar memberId="mochi" size="sm" />
            <span className="text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
              StudyCrew <span className="text-[#2563EB]">AI</span>
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-xs font-semibold text-slate-600 lg:flex"
          >
            <a
              href="#how-it-works"
              className="inline-flex min-h-12 items-center px-1 transition hover:text-slate-950"
            >
              How It Works
            </a>
            <a
              href="#subjects"
              className="inline-flex min-h-12 items-center px-1 transition hover:text-slate-950"
            >
              Subjects
            </a>
            <a
              href="#live-demo"
              className="inline-flex min-h-12 items-center px-1 transition hover:text-slate-950"
            >
              Live Demo
            </a>
            <Link
              href="/playground"
              className="inline-flex min-h-12 items-center px-1 transition hover:text-slate-950"
            >
              Workspace
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/playground"
              className="hidden min-h-12 items-center rounded-full bg-slate-900 px-5 py-2.5 text-xs font-bold text-white shadow-2xs transition hover:bg-slate-800 lg:inline-flex"
            >
              Launch Study Sandbox
            </Link>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-overlay"
              aria-label={
                isMobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              className="inline-flex min-h-12 min-w-12 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8F9FB] text-slate-800 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 lg:hidden"
            >
              {isMobileMenuOpen ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  className="h-5 w-5"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  className="h-5 w-5"
                >
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </header>
      </div>

      {/* Collapsible Mobile / Tablet Hamburger Overlay Menu */}
      {isMobileMenuOpen && (
        <div
          id="mobile-nav-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="fixed inset-0 z-50 flex flex-col bg-slate-900/45 p-4 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div
            className="animate-message-in mx-auto mt-2 w-full max-w-md rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <StudyCrewAvatar memberId="mochi" size="sm" />
                <span className="text-base font-extrabold tracking-tight text-slate-900">
                  StudyCrew <span className="text-[#2563EB]">AI</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex min-h-12 min-w-12 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8F9FB] text-slate-700 transition hover:bg-slate-100"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  className="h-5 w-5"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <nav
              aria-label="Mobile navigation links"
              className="mt-4 flex flex-col gap-2"
            >
              <a
                href="#how-it-works"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex min-h-12 items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-[#F8F9FB] hover:text-slate-900"
              >
                <span>How It Works</span>
                <span className="text-slate-400">→</span>
              </a>
              <a
                href="#subjects"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex min-h-12 items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-[#F8F9FB] hover:text-slate-900"
              >
                <span>Subjects</span>
                <span className="text-slate-400">→</span>
              </a>
              <a
                href="#live-demo"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex min-h-12 items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-[#F8F9FB] hover:text-slate-900"
              >
                <span>Live Demo</span>
                <span className="text-slate-400">→</span>
              </a>
              <Link
                href="/playground"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex min-h-12 items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-[#F8F9FB] hover:text-slate-900"
              >
                <span>Workspace</span>
                <span className="text-slate-400">→</span>
              </Link>
            </nav>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <Link
                href="/playground"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex min-h-12 w-full items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
              >
                Launch Sandbox →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 2. Hero Section + Live Interactive Crew Chat Demo */}
      <section className="mx-auto max-w-6xl p-4 pt-8 pb-10 md:p-6 md:pt-12 md:pb-12 lg:p-8 lg:pt-14">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
            Teach, Don&apos;t Tell · Socratic 3-Turn Study Platform
          </span>

          <h1 className="mt-5 text-3xl leading-[1.12] font-extrabold tracking-tight text-slate-900 md:text-5xl lg:text-6xl">
            Master Any Subject With Your{" "}
            <span className="bg-gradient-to-r from-[#FF7A59] via-[#8B5CF6] to-[#2563EB] bg-clip-text text-transparent">
              3D AI Study Crew
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base lg:text-lg">
            Guided 3-turn Socratic reasoning with progressive hints, Study-Only
            focus guardrails, and unlocked AlgoVision visual step playback—zero
            login required.
          </p>

          {/* Subject Filter Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {SUBJECT_FILTER_PILLS.map((subject) => (
              <Link
                key={subject}
                href={`/playground?subject=${encodeURIComponent(subject)}`}
                className="inline-flex min-h-12 items-center rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-700"
              >
                {subject}
              </Link>
            ))}
          </div>
        </div>

        {/* Centerpiece Interactive Crew Chat Showcase Card */}
        <div
          id="live-demo"
          className="tinycrew-card mx-auto mt-10 max-w-4xl overflow-hidden p-4 md:p-6 lg:p-8"
        >
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Interactive crew demo scenes"
              className="flex flex-nowrap gap-1.5 overflow-x-auto rounded-2xl bg-[#F8F9FB] p-1.5 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {DEMO_SCENES.map((scene) => {
                const isActive = scene.key === activeScene.key;
                return (
                  <button
                    key={scene.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveSceneKey(scene.key)}
                    className={`min-h-12 shrink-0 cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition ${
                      isActive
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {scene.tabLabel}
                  </button>
                );
              })}
            </div>

            {activeScene.isCustomTrigger ? (
              <button
                type="button"
                onClick={() => {
                  setCustomModalError(null);
                  setIsCustomModalOpen(true);
                }}
                className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-2xs transition hover:bg-blue-700 lg:w-auto"
              >
                Try This Topic Live →
              </button>
            ) : (
              <Link
                href={activeScene.href}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-2xs transition hover:bg-blue-700 lg:w-auto"
              >
                Try This Topic Live →
              </Link>
            )}
          </div>

          {/* Active Scene Title */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5E7EB] bg-[#F8F9FB] px-4 py-2.5">
            <span className="text-xs font-bold text-slate-800">
              {activeScene.title}
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
              {activeScene.subject}
            </span>
          </div>

          {/* Multi-Character Animated Chat Feed */}
          <div className="mt-4 space-y-3">
            {activeScene.lines
              .slice(0, visibleLinesCount)
              .map((line, index) => {
                if (line.speaker === "learner") {
                  return (
                    <div
                      key={`${activeScene.key}-${index}`}
                      className="animate-message-in flex justify-end"
                    >
                      <div className="max-w-lg rounded-2xl rounded-br-md bg-slate-900 px-4 py-3 text-xs leading-relaxed text-white sm:text-sm">
                        <span className="mb-1 block text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                          {line.label}
                        </span>
                        {line.text}
                      </div>
                    </div>
                  );
                }

                const crew = STUDY_CREW.find((m) => m.id === line.speaker);
                return (
                  <div
                    key={`${activeScene.key}-${index}`}
                    className="animate-message-in flex items-start gap-3"
                  >
                    <div className="mt-0.5">
                      <StudyCrewAvatar memberId={line.speaker} size="md" />
                    </div>
                    <div
                      className={`max-w-xl rounded-2xl rounded-tl-md border px-4 py-3 text-xs leading-relaxed sm:text-sm ${
                        crew
                          ? `${crew.softBgClass} ${crew.borderClass}`
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-extrabold text-slate-900">
                          {line.label}
                        </span>
                        {line.badge && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              crew?.badgeClass ?? "bg-slate-200 text-slate-800"
                            }`}
                          >
                            {line.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-800">{line.text}</p>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </section>

      {/* 3. Meet Your Study Crew Bento Grid */}
      <section className="mx-auto max-w-6xl p-4 py-10 md:p-6 md:py-12 lg:p-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Meet Your 5-Member AI Study Crew
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Every companion owns a distinct pedagogical role—from Socratic
            questioning to AlgoVision visual traces and study-only guardrails.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STUDY_CREW.map((member) => (
            <div
              key={member.id}
              className="group flex flex-col justify-between rounded-3xl border border-[#E5E7EB] bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_16px_40px_rgba(0,0,0,0.07)] md:p-5"
            >
              <div>
                <div
                  className={`inline-flex rounded-2xl border p-3 transition-transform duration-300 group-hover:scale-105 ${member.softBgClass} ${member.borderClass}`}
                >
                  <StudyCrewAvatar memberId={member.id} size="lg" />
                </div>

                <div className="mt-4">
                  <h3 className="text-base font-extrabold text-slate-900">
                    {member.name}
                  </h3>
                  <span
                    className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${member.badgeClass}`}
                  >
                    {member.role}
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                  {member.tagline}
                </p>
              </div>

              <Link
                href={`/playground?subject=${encodeURIComponent(member.recommendedSubject)}`}
                className="mt-4 inline-flex min-h-12 items-center rounded-xl px-1 text-xs font-bold text-slate-800 transition group-hover:text-blue-600"
              >
                Try {member.recommendedSubject} →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 4. How It Works (3-Step Bento Strip) */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl p-4 py-10 md:p-6 md:py-12 lg:p-8"
      >
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            How StudyCrew Works
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Application-enforced limits keep every 3-turn session focused,
            spoiler-free, and measurable.
          </p>
        </div>

        <div className="flex flex-col gap-5 lg:flex-row">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div
              key={item.step}
              className="tinycrew-card flex flex-1 flex-col justify-between p-4 md:p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex rounded-full border px-3 py-1 font-mono text-xs font-extrabold ${item.accent}`}
                  >
                    Step {item.step}
                  </span>
                  <StudyCrewAvatar memberId={item.crewId} size="md" />
                </div>
                <h3 className="mt-4 text-base font-extrabold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Subject & Custom Notes Launcher Section */}
      <section
        id="subjects"
        className="mx-auto max-w-6xl p-4 py-10 md:p-6 md:py-12 lg:p-8"
      >
        <div className="mb-8 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Jump Straight Into a Study Session
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Launch any curated subject preset or generate an interactive card
              from your own notes.
            </p>
          </div>
          <Link
            href="/playground"
            className="inline-flex min-h-12 items-center rounded-full border border-[#E5E7EB] bg-white px-5 py-2.5 text-xs font-bold text-slate-800 shadow-2xs transition hover:border-slate-300"
          >
            Open Full Workspace →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Custom Notes / Problem Uploader Card */}
          <button
            type="button"
            onClick={() => {
              setCustomModalError(null);
              setIsCustomModalOpen(true);
            }}
            className="group flex min-h-12 cursor-pointer flex-col justify-between rounded-3xl border-2 border-dashed border-blue-300 bg-gradient-to-br from-blue-50/80 to-white p-4 text-left shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition hover:-translate-y-1 hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 md:p-6"
          >
            <div>
              <span className="inline-flex items-center rounded-full bg-blue-600 px-3 py-1 text-[11px] font-bold text-white">
                + Paste Your Own Notes / Problem
              </span>
              <h3 className="mt-3 text-base font-extrabold text-slate-900">
                Custom AI Study Card Generator
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Paste any equation, code snippet, chemical reaction, or lecture
                notes to generate checkpoints and AlgoVision steps.
              </p>
            </div>
            <span className="mt-4 text-xs font-bold text-blue-700 group-hover:underline">
              Create Custom Session →
            </span>
          </button>

          {/* Preset Topic Cards */}
          {SUBJECT_PRESETS.map((preset) => {
            const subjectLabel = preset.subject ?? "Custom Notes";
            const badgeStyle =
              SUBJECT_BADGE_COLORS[subjectLabel] ??
              "bg-slate-100 text-slate-800";
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => launchPlaygroundWithCard(preset)}
                className="group flex min-h-12 cursor-pointer flex-col justify-between rounded-3xl border border-[#E5E7EB] bg-white p-4 text-left shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition hover:-translate-y-1 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 md:p-6"
              >
                <div>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeStyle}`}
                  >
                    {subjectLabel}
                  </span>
                  <h3 className="mt-3 text-base font-extrabold text-slate-900">
                    {preset.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {preset.subtitle}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs font-bold text-slate-800 group-hover:text-blue-600">
                  <span>{preset.checkpoints.length} checkpoints</span>
                  <span>Start 3-Turn Run →</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. Minimalist Rounded Footer */}
      <footer className="mx-auto max-w-6xl p-4 pt-4 pb-24 sm:pb-14 md:px-6 lg:px-8">
        <div className="tinycrew-card flex flex-col items-start justify-between gap-4 px-5 py-5 text-xs text-slate-600 lg:flex-row lg:items-center lg:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <StudyCrewAvatar memberId="sprout" size="sm" />
            <span className="font-extrabold text-slate-900">StudyCrew AI</span>
            <span className="text-slate-400">·</span>
            <span>Teach, Don&apos;t Tell · Socratic &amp; AlgoVision Tutor</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-semibold">
            <a
              href="#live-demo"
              className="inline-flex min-h-12 items-center hover:text-slate-900"
            >
              Live Demo
            </a>
            <a
              href="#subjects"
              className="inline-flex min-h-12 items-center hover:text-slate-900"
            >
              Subjects
            </a>
            <Link
              href="/playground"
              className="inline-flex min-h-12 items-center text-blue-600 hover:underline"
            >
              Launch Study Sandbox
            </Link>
          </div>
        </div>
      </footer>

      {/* Custom Topic Generator Modal */}
      {isCustomModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tinycrew-custom-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E5E7EB] bg-white p-4 shadow-2xl md:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <StudyCrewAvatar memberId="pixel" size="md" />
                <div>
                  <h2
                    id="tinycrew-custom-modal-title"
                    className="text-lg font-extrabold text-slate-900"
                  >
                    Generate Custom Study Card
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Paste notes or a problem from any subject to launch a
                    closed-world 3-turn session.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCustomModalOpen(false)}
                className="min-h-12 cursor-pointer rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="tinycrew-subject-select"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Subject Domain
                  </label>
                  <select
                    id="tinycrew-subject-select"
                    value={customSubject}
                    onChange={(e) =>
                      setCustomSubject(e.target.value as SubjectDomain)
                    }
                    className="mt-1 min-h-12 w-full rounded-2xl border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-2 text-base text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
                  >
                    {SUBJECT_DOMAINS.map((domain) => (
                      <option key={domain} value={domain}>
                        {domain}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="tinycrew-topic-title"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Topic Title (optional)
                  </label>
                  <input
                    id="tinycrew-topic-title"
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="e.g., Snell's Law or Merge Sort"
                    className="mt-1 min-h-12 w-full rounded-2xl border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-2 text-base text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="tinycrew-study-input"
                  className="block text-xs font-bold text-slate-700"
                >
                  Study Notes, Equation, Code, or Problem Prompt *
                </label>
                <textarea
                  id="tinycrew-study-input"
                  rows={5}
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="Paste your study material here..."
                  className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-2.5 text-base text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="tinycrew-manual-question"
                  className="block text-xs font-bold text-slate-700"
                >
                  Manual Practice Question (only if applying without AI
                  generation)
                </label>
                <textarea
                  id="tinycrew-manual-question"
                  rows={2}
                  value={manualQuestion}
                  onChange={(e) => setManualQuestion(e.target.value)}
                  placeholder="Optional question for manual offline mode..."
                  className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-2.5 text-base text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
                />
              </div>

              {customModalError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
                >
                  {customModalError}
                </div>
              )}

              <div className="flex flex-col-reverse items-stretch justify-end gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                <button
                  type="button"
                  disabled={isGeneratingTopic}
                  onClick={handleApplyManualCustomTopic}
                  className="min-h-12 cursor-pointer rounded-full border border-[#E5E7EB] bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Use Notes Directly
                </button>
                <button
                  type="button"
                  disabled={isGeneratingTopic}
                  onClick={() => void handleGenerateCustomTopic()}
                  className="min-h-12 cursor-pointer rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isGeneratingTopic
                    ? "Generating Study Session..."
                    : "Generate & Launch Study Session"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
