"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StudyCrewAvatar } from "@/components/StudyCrewAvatar";
import { STUDY_CREW, type StudyCrewId } from "@/lib/studyCrew";
import type { SubjectDomain } from "@/lib/types";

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

export interface CrewDemoShowcaseProps {
  onOpenCustomModal: () => void;
}

export function CrewDemoShowcase({
  onOpenCustomModal,
}: CrewDemoShowcaseProps) {
  const [activeSceneKey, setActiveSceneKey] =
    useState<DemoSceneKey>("binary_search");
  const [visibleLinesCount, setVisibleLinesCount] = useState(5);

  const activeScene =
    DEMO_SCENES.find((scene) => scene.key === activeSceneKey) ?? DEMO_SCENES[0];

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

  return (
    <div
      id="live-demo"
      className="tinycrew-card mx-auto mt-10 max-w-4xl scroll-mt-24 overflow-hidden p-4 md:p-6 lg:p-8"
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
            onClick={onOpenCustomModal}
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

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5E7EB] bg-[#F8F9FB] px-4 py-2.5">
        <span className="text-xs font-bold text-slate-800">
          {activeScene.title}
        </span>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
          {activeScene.subject}
        </span>
      </div>

      <div className="mt-4 space-y-3">
        {activeScene.lines.slice(0, visibleLinesCount).map((line, index) => {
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

          const crew = STUDY_CREW.find((member) => member.id === line.speaker);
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
  );
}
