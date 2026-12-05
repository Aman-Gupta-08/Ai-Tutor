"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CrewDemoShowcase } from "@/components/CrewDemoShowcase";
import { CustomTopicModal } from "@/components/CustomTopicModal";
import { HomeNavbar } from "@/components/HomeNavbar";
import { StudyCrewAvatar } from "@/components/StudyCrewAvatar";
import { STUDY_CREW, type StudyCrewId } from "@/lib/studyCrew";
import { SUBJECT_PRESETS } from "@/lib/subjects";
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

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Speak, Type, or Paste Notes",
    description:
      "Start with Binary Search, use voice dictation or text, pick from 8 presets, or paste lecture notes—with default Gemini or your own key.",
    accent: "bg-[#FFF1EC] text-[#C84B2C] border-[#FFD5C8]",
    crewId: "pixel" as StudyCrewId,
  },
  {
    step: "02",
    title: "Draw & Reason in 3 Socratic Turns",
    description:
      "Sketch steps on the shared whiteboard while Mochi and Jelly diagnose your reasoning—nudging with up to 2 progressive hints without spoiling answers.",
    accent: "bg-violet-50 text-violet-700 border-violet-200",
    crewId: "jelly" as StudyCrewId,
  },
  {
    step: "03",
    title: "Unlock Visual Playback & Summary",
    description:
      "Complete your run (or click Show Solution) to unlock animated AlgoVision step playback, tutor ink traces, and an evidence-based summary.",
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

export default function TinycrewHomePage() {
  const router = useRouter();
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  function launchPlaygroundWithCard(card: ConceptCardData) {
    try {
      window.sessionStorage.setItem(
        CUSTOM_TOPIC_STORAGE_KEY,
        JSON.stringify(card)
      );
    } catch {
      // Ignore storage failures when private mode restricts sessionStorage
    }
    setIsCustomModalOpen(false);
    router.push("/playground?custom=1");
  }

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#111827]">
      <HomeNavbar />

      <section className="mx-auto max-w-6xl px-4 pt-10 pb-10 md:px-6 md:pt-14 md:pb-12 lg:px-8 lg:pt-16">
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
            Speak or type your reasoning across 3 Socratic turns while drawing on
            a shared whiteboard with live AlgoVision tutor ink—zero login
            required, with optional personal Gemini key support.
          </p>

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

        <CrewDemoShowcase onOpenCustomModal={() => setIsCustomModalOpen(true)} />
      </section>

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

      <section
        id="how-it-works"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10 md:px-6 md:py-12 lg:px-8"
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

      <section
        id="subjects"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10 md:px-6 md:py-12 lg:px-8"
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
          <button
            type="button"
            onClick={() => setIsCustomModalOpen(true)}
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

      <CustomTopicModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onTopicCreated={launchPlaygroundWithCard}
        variant="tinycrew"
      />
    </div>
  );
}
