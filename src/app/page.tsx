"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BrainyTutorLogoIcon,
  FeatureGuardrailShieldIcon,
  FeaturePlaybackIcon,
  FeatureTutorBrainIcon,
  FeatureUploaderGlobeIcon,
  HeroLearnerOutlineIcon,
  MonitorBookOutlineIcon,
  WhiteboardOutlineIcon,
} from "@/components/LandingIcons";
import { buildCustomSubjectCard, SUBJECT_DOMAINS } from "@/lib/subjects";
import type { ConceptCardData, SubjectDomain } from "@/lib/types";

const HERO_SUBJECT_PILLS: readonly Exclude<SubjectDomain, "Custom Notes">[] = [
  "DSA & Coding",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
];

const CUSTOM_TOPIC_STORAGE_KEY = "ai_tutor_custom_topic";

const DEMO_PREVIEW_STEPS = [
  {
    step: 1,
    badge: "Turn 1 · Hint 1 of 2",
    arrayMid: 4,
    arrayLow: 0,
    arrayHigh: 8,
    tutorLine:
      "You set low = 0 and high = 8. What index is mid = Math.floor((0 + 8) / 2), and how does array[mid] compare to 31?",
  },
  {
    step: 2,
    badge: "Turn 2 · Hint 2 of 2",
    arrayMid: 6,
    arrayLow: 5,
    arrayHigh: 8,
    tutorLine:
      "Nice! array[4] = 23 < 31, so low = 5. Now compute mid for [5..8] and check whether 31 is left or right.",
  },
  {
    step: 3,
    badge: "Turn 3 · Demonstrated Understanding",
    arrayMid: 5,
    arrayLow: 5,
    arrayHigh: 5,
    tutorLine:
      "Spot on! array[6] = 38 > 31 moves high = 5, and mid = 5 finds 31 after inspecting 3 middle elements.",
  },
] as const;

interface GenerateTopicApiResponse {
  success: boolean;
  data?: { studyTopic: ConceptCardData };
  error?: { code?: string; message?: string };
}

export default function LandingPage() {
  const router = useRouter();
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [previewStepIndex, setPreviewStepIndex] = useState(0);

  // Custom Study Sandbox Modal state
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customSubject, setCustomSubject] =
    useState<SubjectDomain>("Custom Notes");
  const [customTitle, setCustomTitle] = useState("");
  const [customInput, setCustomInput] = useState("");
  const [manualQuestion, setManualQuestion] = useState("");
  const [isGeneratingTopic, setIsGeneratingTopic] = useState(false);
  const [customModalError, setCustomModalError] = useState<string | null>(null);

  useEffect(() => {
    if (!isPreviewPlaying) {
      return;
    }
    const timer = setInterval(() => {
      setPreviewStepIndex((prev) => (prev + 1) % DEMO_PREVIEW_STEPS.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [isPreviewPlaying]);

  function launchPlaygroundWithCard(card: ConceptCardData) {
    try {
      window.sessionStorage.setItem(
        CUSTOM_TOPIC_STORAGE_KEY,
        JSON.stringify(card)
      );
    } catch {
      // Fallback safely if storage is unavailable
    }
    setIsCustomModalOpen(false);
    router.push("/playground?custom=1");
  }

  async function handleGenerateCustomSandbox() {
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

  function handleApplyManualSandbox() {
    if (!customInput.trim()) {
      setCustomModalError("Please paste your study notes.");
      return;
    }
    if (!manualQuestion.trim()) {
      setCustomModalError(
        "Please enter a practice question for manual mode, or click 'Generate Free Study Sandbox'."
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

  const activePreview = DEMO_PREVIEW_STEPS[previewStepIndex];

  return (
    <div className="min-h-screen bg-[#FDF2EC] text-[#2C1B14]">
      {/* 1. Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#EAD5C8]/70 bg-[#FDF2EC]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <BrainyTutorLogoIcon />
            <div className="leading-none">
              <span className="block text-sm font-black tracking-wider text-[#2C1B14] uppercase">
                BRAINY
              </span>
              <span className="block text-xs font-extrabold tracking-widest text-[#D96B43] uppercase">
                TUTOR
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-xs font-semibold text-[#5B4236] md:flex"
          >
            <a href="#value-prop" className="transition hover:text-[#D96B43]">
              About
            </a>
            <a href="#features" className="transition hover:text-[#D96B43]">
              Features
            </a>
            <a href="#uploader" className="transition hover:text-[#D96B43]">
              Upload Notes
            </a>
            <a href="#action-peek" className="transition hover:text-[#D96B43]">
              Demo
            </a>
            <a href="#reviews" className="transition hover:text-[#D96B43]">
              Reviews
            </a>
            <Link href="/playground" className="transition hover:text-[#D96B43]">
              Playground
            </Link>
          </nav>

          <Link
            href="/playground"
            className="inline-flex items-center rounded-lg bg-[#D96B43] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#C85B32]"
          >
            Try Now
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-[#2C1B14] sm:text-4xl lg:text-[42px]">
              Transform Any Study Material Into An Interactive{" "}
              <span className="text-[#D96B43]">3D Journey</span>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[#6E5347] sm:text-base">
              Master algorithms, equations, reactions, and essays through a
              strict 3-turn Socratic dialogue paired with AlgoVision step-by-step
              playback.
            </p>

            {/* Subject Pill Filters */}
            <div className="flex flex-wrap gap-2">
              {HERO_SUBJECT_PILLS.map((subject) => (
                <Link
                  key={subject}
                  href={`/playground?subject=${encodeURIComponent(subject)}`}
                  className="rounded-md border border-[#E2C6B5] bg-[#FFF5F0] px-3 py-1.5 text-[11px] font-bold text-[#5B4236] shadow-2xs transition hover:border-[#D96B43] hover:bg-[#F9E6DC] hover:text-[#2C1B14]"
                >
                  {subject}
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/playground"
                className="inline-flex items-center rounded-lg bg-[#D96B43] px-6 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#C85B32]"
              >
                Try Live Demo
              </Link>
              <button
                type="button"
                onClick={() => {
                  setCustomModalError(null);
                  setIsCustomModalOpen(true);
                }}
                className="cursor-pointer rounded-lg border border-[#D96B43] bg-[#FFF5F0] px-5 py-3 text-xs font-bold text-[#C85B32] transition hover:bg-[#F9E6DC]"
              >
                Paste Study Notes
              </button>
            </div>
          </div>

          {/* Right Hero Mascot + Hand-Drawn Outline Student Graphic */}
          <div className="relative flex items-center justify-center lg:col-span-6">
            <div className="relative flex w-full max-w-lg items-end justify-center gap-4">
              <div className="relative overflow-hidden rounded-3xl border-2 border-[#EAD5C8] bg-[#FDF2EC] p-2 shadow-sm">
                <img
                  src="/images/mascot-hero.jpg"
                  alt="Brainy Tutor 3D mascot with glasses and brown blazer in front of a bookshelf"
                  className="h-64 w-64 rounded-2xl object-cover sm:h-72 sm:w-72"
                />
              </div>
              <div className="hidden rounded-2xl border border-[#EAD5C8] bg-[#FFF5F0] p-4 shadow-2xs sm:block">
                <HeroLearnerOutlineIcon />
                <p className="mt-1 text-center text-[11px] font-bold text-[#5B4236]">
                  3-Turn Socratic Loop
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Peach-Cream Ticker Strip */}
      <div className="border-y border-[#EAD5C8] bg-[#F9E6DC] py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4 text-[11px] font-bold tracking-widest text-[#6E5347] uppercase">
          <span>DSA &amp; Coding</span>
          <span className="text-[#D96B43]">•</span>
          <span>Mathematics</span>
          <span className="text-[#D96B43]">•</span>
          <span>Physics</span>
          <span className="text-[#D96B43]">•</span>
          <span>Chemistry</span>
          <span className="text-[#D96B43]">•</span>
          <span>Biology</span>
          <span className="text-[#D96B43]">•</span>
          <span>History</span>
          <span className="text-[#D96B43]">•</span>
          <span>Custom Notes</span>
        </div>
      </div>

      {/* 2. Interactive Value Prop (Clipboard Mascot Left, Text Right) */}
      <section
        id="value-prop"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="flex justify-center lg:col-span-5">
            <img
              src="/images/mascot-clipboard.jpg"
              alt="Brainy Tutor mascot holding a clipboard"
              className="h-72 w-72 rounded-3xl border-2 border-[#EAD5C8] object-cover shadow-sm"
            />
          </div>

          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex rounded-full bg-[#F9E6DC] px-3 py-1 text-[11px] font-bold text-[#C85B32]">
              Built for Active Recall
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#2C1B14] sm:text-3xl">
              Strictly Study-Focused,{" "}
              <span className="text-[#D96B43]">100% Socratic Tutor</span>
            </h2>
            <p className="text-sm leading-relaxed text-[#6E5347]">
              Unlike open-ended chatbots that spoil answers or drift off-topic,
              Brainy Tutor grounds every turn in your Concept Card and diagnoses
              your exact missing checkpoint.
            </p>
            <ul className="space-y-2.5 pt-1 text-sm text-[#2C1B14]">
              {[
                "Strict 3-turn reasoning cap with deterministic hint budgets",
                "Zero direct spoilers in Hint 1 or Hint 2",
                "Firm Study-Only Focus redirect for off-topic or injection attempts",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D96B43] text-xs font-bold text-white">
                    ✓
                  </span>
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. One Workspace Features Grid (Warm Cream Banner + Pointing Mascot + 4 Feature Cards) */}
      <section
        id="features"
        className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8"
      >
        <div className="relative overflow-hidden rounded-3xl border border-[#EAD5C8] bg-[#F9E6DC] p-8 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h2 className="text-2xl font-extrabold tracking-tight text-[#2C1B14] sm:text-3xl">
                One Unified Workspace for Visual Playback &amp; Guided Thinking
              </h2>
              <p className="text-sm leading-relaxed text-[#5B4236]">
                Inspect problem states on the left while reasoning step-by-step
                with our Khanmigo-inspired Socratic coach on the right.
              </p>
              <Link
                href="/playground"
                className="inline-flex items-center rounded-lg border border-[#D96B43] bg-[#FFF5F0] px-4 py-2 text-xs font-bold text-[#C85B32] transition hover:bg-[#D96B43] hover:text-white"
              >
                Open Interactive Sandbox
              </Link>
            </div>

            <div className="flex justify-center lg:col-span-5">
              <img
                src="/images/mascot-pointing.jpg"
                alt="Brainy Tutor mascot pointing upward in an aha teaching gesture"
                className="h-64 w-64 rounded-2xl border-2 border-[#EAD5C8] object-cover shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* 4 Warm-Bordered Feature Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E5C9B9] bg-[#FFF5F0] p-5 text-center shadow-2xs transition hover:-translate-y-0.5 hover:border-[#D96B43]">
            <div className="mx-auto flex justify-center">
              <FeaturePlaybackIcon />
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-[#2C1B14]">
              Interactive Visual Playback
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6E5347]">
              AlgoVision array pointers, equation transitions, reaction cards,
              and timeline playback unlocked post-attempt.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5C9B9] bg-[#FFF5F0] p-5 text-center shadow-2xs transition hover:-translate-y-0.5 hover:border-[#D96B43]">
            <div className="mx-auto flex justify-center">
              <FeatureTutorBrainIcon />
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-[#2C1B14]">
              Khanmigo Socratic Tutor
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6E5347]">
              Switch between Tutor Me, Quiz Me, Explain Back, and Code &amp;
              Logic Coach with live checkpoint self-checks.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5C9B9] bg-[#FFF5F0] p-5 text-center shadow-2xs transition hover:-translate-y-0.5 hover:border-[#D96B43]">
            <div className="mx-auto flex justify-center">
              <FeatureGuardrailShieldIcon />
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-[#2C1B14]">
              Secure &amp; Guardrailed
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6E5347]">
              Server-enforced turn caps, XML input isolation, Study-Only focus
              redirects, and zero leaked API secrets.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5C9B9] bg-[#FFF5F0] p-5 text-center shadow-2xs transition hover:-translate-y-0.5 hover:border-[#D96B43]">
            <div className="mx-auto flex justify-center">
              <FeatureUploaderGlobeIcon />
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-[#2C1B14]">
              Custom Study Uploader
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6E5347]">
              Paste lecture notes, equations, or code snippets to generate
              checkpoints and visual steps automatically.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Upload & Custom Feature Showcase (Pen Mascot Left, Text Right) */}
      <section
        id="uploader"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="flex justify-center lg:col-span-5">
            <img
              src="/images/mascot-pen.jpg"
              alt="Brainy Tutor mascot holding a pen"
              className="h-72 w-72 rounded-3xl border-2 border-[#EAD5C8] object-cover shadow-sm"
            />
          </div>

          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex rounded-full bg-[#F9E6DC] px-3 py-1 text-[11px] font-bold text-[#C85B32]">
              Any Subject · Zero Friction
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#2C1B14] sm:text-3xl">
              Import Any Study Material
            </h2>
            <p className="text-sm leading-relaxed text-[#6E5347]">
              Studying Java Servlets, quadratic equations, chemical
              stoichiometry, cellular respiration, or the Industrial Revolution?
              Paste your notes and let Gemini build a closed-world Concept Card
              with checkpoints and AlgoVision visual steps.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  setCustomModalError(null);
                  setIsCustomModalOpen(true);
                }}
                className="cursor-pointer rounded-lg bg-[#D96B43] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#C85B32]"
              >
                Import &amp; Generate Study Card
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Interface Peek Video Section */}
      <section
        id="action-peek"
        className="border-y border-[#EAD5C8] bg-[#F9E6DC] py-14"
      >
        <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              <h2 className="text-2xl font-extrabold tracking-tight text-[#2C1B14] sm:text-3xl">
                See AlgoVision &amp; Khanmigo In Action
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[#5B4236]">
                Preview how the pointer visualizer locks until you complete your
                3-turn explanation, then unlocks interactive iteration playback
                alongside your Understanding Summary.
              </p>
              <button
                type="button"
                onClick={() => setIsPreviewPlaying((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#D96B43] bg-[#FFF5F0] px-4 py-2 text-xs font-bold text-[#C85B32] transition hover:bg-[#D96B43] hover:text-white"
              >
                <span>{isPreviewPlaying ? "❚❚ Pause Preview" : "▶ Play Interactive Preview"}</span>
              </button>
            </div>
            <div className="flex justify-center lg:col-span-4">
              <MonitorBookOutlineIcon />
            </div>
          </div>

          {/* Inline Video/Demo Panel with Terracotta Play Overlay */}
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="relative overflow-hidden rounded-2xl border-2 border-[#2C1B14]/15 bg-[#1E1410] p-5 text-white shadow-lg lg:col-span-7">
              <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5 text-xs">
                <span className="font-bold tracking-wider text-[#F4A27E] uppercase">
                  Binary Search · Target 31
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px]">
                  {activePreview.badge}
                </span>
              </div>

              {/* Array Visual Preview */}
              <div className="grid grid-cols-9 gap-1.5 py-2">
                {[3, 8, 12, 17, 23, 31, 38, 42, 56].map((val, idx) => {
                  const isMid = idx === activePreview.arrayMid;
                  const isEliminated =
                    idx < activePreview.arrayLow ||
                    idx > activePreview.arrayHigh;
                  return (
                    <div
                      key={idx}
                      className={`flex flex-col items-center transition-all duration-300 ${
                        isEliminated ? "opacity-30" : "opacity-100"
                      }`}
                    >
                      <span className="font-mono text-[10px] text-white/60">
                        {idx}
                      </span>
                      <div
                        className={`mt-1 flex h-9 w-full items-center justify-center rounded-md font-mono text-xs font-bold ${
                          isMid
                            ? "bg-[#D96B43] text-white ring-2 ring-[#FDBA74]"
                            : "bg-white/10 text-white"
                        }`}
                      >
                        {val}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 rounded-xl bg-white/10 p-3 text-xs leading-relaxed text-[#FDF2EC]">
                {activePreview.tutorLine}
              </div>

              {/* Terracotta Play Button Overlay when paused */}
              {!isPreviewPlaying && (
                <button
                  type="button"
                  aria-label="Play AlgoVision interactive preview"
                  onClick={() => setIsPreviewPlaying(true)}
                  className="absolute inset-0 flex cursor-pointer items-center justify-center bg-[#2C1B14]/35 transition hover:bg-[#2C1B14]/25"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#D96B43] text-xl text-white shadow-xl ring-4 ring-white/80 transition-transform hover:scale-105">
                    ▶
                  </span>
                </button>
              )}
            </div>

            <div className="space-y-3 lg:col-span-5">
              <button
                type="button"
                onClick={() => setIsPreviewPlaying((prev) => !prev)}
                className="flex cursor-pointer items-center gap-2.5 text-sm font-extrabold text-[#2C1B14] transition hover:text-[#D96B43]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#2C1B14] bg-[#FFF5F0] text-xs">
                  {isPreviewPlaying ? "❚❚" : "▶"}
                </span>
                <span>{isPreviewPlaying ? "Pause Video Preview" : "Play Video"}</span>
              </button>
              <p className="text-xs leading-relaxed text-[#5B4236]">
                Step through all 3 Binary Search turns (
                <code className="font-mono font-bold">mid = 4 → 6 → 5</code>) or
                open the live playground to test your own reasoning against
                Gemini.
              </p>
              <div className="flex gap-1.5 pt-1">
                {DEMO_PREVIEW_STEPS.map((s, idx) => (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => {
                      setIsPreviewPlaying(false);
                      setPreviewStepIndex(idx);
                    }}
                    className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                      previewStepIndex === idx
                        ? "bg-[#D96B43] text-white"
                        : "border border-[#D9B8A6] bg-[#FFF5F0] text-[#5B4236]"
                    }`}
                  >
                    Turn {s.step}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Socratic Pedagogy Section (Sitting/Reading Mascot Left, Text Right) */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="flex justify-center lg:col-span-5">
            <img
              src="/images/mascot-reading.jpg"
              alt="Brainy Tutor mascot sitting on a wooden chair reading a book"
              className="h-72 w-72 rounded-3xl border-2 border-[#EAD5C8] object-cover shadow-sm"
            />
          </div>

          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex rounded-full bg-[#F9E6DC] px-3 py-1 text-[11px] font-bold text-[#C85B32]">
              Teach, Don&apos;t Tell
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#2C1B14] sm:text-3xl">
              Never Be Given The Answer. Always Understand The Solution
            </h2>
            <p className="text-sm leading-relaxed text-[#6E5347]">
              Every run enforces a 3-turn limit, a maximum of 2 progressive
              hints (or 1 when a Turn-1 neutral clarification is used), an
              explicit &ldquo;Show Solution&rdquo; safety valve, and an
              evidence-based Understanding Summary:
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                Demonstrated Understanding
              </span>
              <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                Developing
              </span>
              <span className="rounded-full border border-[#D9B8A6] bg-[#F9E6DC] px-3 py-1 text-xs font-bold text-[#5B4236]">
                Getting Started
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Testimonials Showcase */}
      <section
        id="reviews"
        className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-[#EAD5C8] bg-[#F9E6DC] p-6">
            <span className="block font-serif text-3xl leading-none font-bold text-[#D96B43]">
              &ldquo;
            </span>
            <p className="mt-2 text-xs leading-relaxed text-[#5B4236]">
              Pasting my{" "}
              <strong className="text-[#2C1B14]">Java Servlets</strong> notes
              for <code className="font-mono">ServletConfig</code> vs{" "}
              <code className="font-mono">ServletContext</code> turned a wall of
              text into a 3-turn quiz that caught the exact scope detail I
              kept mixing up.
            </p>
            <p className="mt-4 text-xs font-extrabold text-[#2C1B14]">
              Aarav M.
            </p>
            <p className="text-[11px] text-[#6E5347]">CS Undergraduate</p>
          </div>

          <div className="rounded-2xl border border-[#D9B8A6] bg-[#F7DFD2] p-6 shadow-sm">
            <span className="block font-serif text-3xl leading-none font-bold text-[#C85B32]">
              &ldquo;
            </span>
            <p className="mt-2 text-xs leading-relaxed text-[#2C1B14]">
              For <strong className="text-[#2C1B14]">High School Physics</strong>
              , Brainy Tutor wouldn&apos;t hand me the acceleration formula—it
              nudged me to subtract friction first, and the step cards made{" "}
              <code className="font-mono">F_net = ma</code> click immediately.
            </p>
            <p className="mt-4 text-xs font-extrabold text-[#2C1B14]">
              Maya R.
            </p>
            <p className="text-[11px] text-[#5B4236]">AP Physics Student</p>
          </div>

          <div className="rounded-2xl border border-[#EAD5C8] bg-[#F9E6DC] p-6">
            <span className="block font-serif text-3xl leading-none font-bold text-[#D96B43]">
              &ldquo;
            </span>
            <p className="mt-2 text-xs leading-relaxed text-[#5B4236]">
              The Spoiler-Guard on{" "}
              <strong className="text-[#2C1B14]">Binary Search Tracing</strong>{" "}
              forced me to calculate <code className="font-mono">mid</code>{" "}
              myself first, then unlocked the{" "}
              <code className="font-mono">low / mid / high</code> pointer
              playback to verify every step.
            </p>
            <p className="mt-4 text-xs font-extrabold text-[#2C1B14]">
              Devon K.
            </p>
            <p className="text-[11px] text-[#6E5347]">Interview Prep</p>
          </div>
        </div>
      </section>

      {/* 8. Bottom Interactive Call to Action */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#EAD5C8] bg-[#F9E6DC] p-8 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
            <div className="flex justify-center md:col-span-4">
              <div className="rounded-2xl border border-[#EAD5C8] bg-[#FFF5F0] p-4 shadow-2xs">
                <WhiteboardOutlineIcon />
              </div>
            </div>
            <div className="space-y-4 md:col-span-8">
              <h2 className="text-2xl font-extrabold tracking-tight text-[#2C1B14] sm:text-3xl">
                Ready to start your next interactive study session?
              </h2>
              <p className="text-sm leading-relaxed text-[#5B4236]">
                Paste your own lecture notes or pick a preset topic to generate
                a closed-world Concept Card, 3-turn Socratic coach, and
                AlgoVision step playback.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCustomModalError(null);
                    setIsCustomModalOpen(true);
                  }}
                  className="cursor-pointer rounded-lg bg-[#D96B43] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#C85B32]"
                >
                  Generate Free Study Sandbox
                </button>
                <Link
                  href="/playground"
                  className="inline-flex items-center rounded-lg border border-[#D96B43] bg-[#FFF5F0] px-5 py-2.5 text-xs font-bold text-[#C85B32] transition hover:bg-white"
                >
                  Open Binary Search Demo
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Footer Panel */}
      <footer className="border-t border-[#EAD5C8] bg-[#FDF2EC] pt-10 pb-8 text-[#5B4236]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-4 border-b border-[#EAD5C8] pb-8 text-center">
            <div className="flex items-center gap-2">
              <BrainyTutorLogoIcon />
              <span className="text-sm font-black tracking-wider text-[#2C1B14] uppercase">
                BRAINY <span className="text-[#D96B43]">TUTOR</span>
              </span>
            </div>
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap justify-center gap-5 text-xs font-semibold"
            >
              <a href="#value-prop" className="hover:text-[#D96B43]">
                About
              </a>
              <a href="#features" className="hover:text-[#D96B43]">
                Features
              </a>
              <a href="#uploader" className="hover:text-[#D96B43]">
                Upload Notes
              </a>
              <Link href="/playground" className="hover:text-[#D96B43]">
                Playground
              </Link>
              <a href="#reviews" className="hover:text-[#D96B43]">
                Reviews
              </a>
            </nav>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 text-xs sm:grid-cols-3">
            <div>
              <p className="font-extrabold tracking-wider text-[#2C1B14] uppercase">
                Study Campus
              </p>
              <p className="mt-1 text-[#6E5347]">
                AlgoVision + Khanmigo Socratic Lab · Open Web Sandbox
              </p>
            </div>
            <div>
              <p className="font-extrabold tracking-wider text-[#2C1B14] uppercase">
                Fast Contact
              </p>
              <p className="mt-1 text-[#6E5347]">
                hello@brainytutor.local · Zero-Login Free Access
              </p>
            </div>
            <div className="sm:text-right">
              <p className="font-extrabold tracking-wider text-[#2C1B14] uppercase">
                Connect
              </p>
              <div className="mt-2 flex gap-2 sm:justify-end">
                {["GH", "YT", "IG", "X"].map((label) => (
                  <span
                    key={label}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#D96B43] text-[10px] font-bold text-white"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAD5C8] pt-4 text-[11px] text-[#6E5347]">
            <p>© 2026 Brainy Tutor · Teach, Don&apos;t Tell</p>
            <div className="flex gap-4">
              <Link href="/playground" className="hover:text-[#D96B43]">
                Launch Playground
              </Link>
              <span>Closed-World Socratic AI</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Custom Study Sandbox Modal (reachable from Generate Free Study Sandbox / Paste Study Notes) */}
      {isCustomModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="landing-custom-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C1B14]/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAD5C8] bg-[#FFF5F0] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#EAD5C8] pb-4">
              <div>
                <h2
                  id="landing-custom-modal-title"
                  className="text-lg font-extrabold text-[#2C1B14]"
                >
                  Generate Free Study Sandbox
                </h2>
                <p className="mt-1 text-xs text-[#6E5347]">
                  Paste any notes, equation, code snippet, reaction, or topic
                  to launch an interactive 3-turn Socratic workspace.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCustomModalOpen(false)}
                className="cursor-pointer rounded-lg px-2 py-1 text-sm font-semibold text-[#6E5347] hover:bg-[#F9E6DC]"
              >
                Close
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="landing-subject-select"
                    className="block text-xs font-bold text-[#2C1B14]"
                  >
                    Subject Domain
                  </label>
                  <select
                    id="landing-subject-select"
                    value={customSubject}
                    onChange={(e) =>
                      setCustomSubject(e.target.value as SubjectDomain)
                    }
                    className="mt-1 w-full rounded-xl border border-[#EAD5C8] bg-white px-3 py-2 text-sm text-[#2C1B14] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20"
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
                    htmlFor="landing-topic-title"
                    className="block text-xs font-bold text-[#2C1B14]"
                  >
                    Topic Title (optional)
                  </label>
                  <input
                    id="landing-topic-title"
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="e.g., Java Servlets or Snell's Law"
                    className="mt-1 w-full rounded-xl border border-[#EAD5C8] bg-white px-3 py-2 text-sm text-[#2C1B14] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="landing-study-input"
                  className="block text-xs font-bold text-[#2C1B14]"
                >
                  Study Material, Problem, or Lecture Notes *
                </label>
                <textarea
                  id="landing-study-input"
                  rows={5}
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="Paste your study notes or problem prompt here..."
                  className="mt-1 w-full rounded-xl border border-[#EAD5C8] bg-white px-3 py-2 text-sm text-[#2C1B14] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="landing-manual-question"
                  className="block text-xs font-bold text-[#2C1B14]"
                >
                  Manual Practice Question (only if applying without AI
                  generation)
                </label>
                <textarea
                  id="landing-manual-question"
                  rows={2}
                  value={manualQuestion}
                  onChange={(e) => setManualQuestion(e.target.value)}
                  placeholder="Optional question for manual offline mode..."
                  className="mt-1 w-full rounded-xl border border-[#EAD5C8] bg-white px-3 py-2 text-sm text-[#2C1B14] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20"
                />
              </div>

              {customModalError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
                >
                  {customModalError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#EAD5C8] pt-4">
                <button
                  type="button"
                  disabled={isGeneratingTopic}
                  onClick={handleApplyManualSandbox}
                  className="cursor-pointer rounded-xl border border-[#EAD5C8] bg-white px-4 py-2 text-xs font-bold text-[#2C1B14] hover:bg-[#F9E6DC] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Use Notes Directly
                </button>
                <button
                  type="button"
                  disabled={isGeneratingTopic}
                  onClick={() => void handleGenerateCustomSandbox()}
                  className="cursor-pointer rounded-xl bg-[#D96B43] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#C85B32] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isGeneratingTopic
                    ? "Generating Study Sandbox..."
                    : "Generate Free Study Sandbox"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
