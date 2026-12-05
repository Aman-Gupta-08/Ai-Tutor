"use client";

import Link from "next/link";
import { useState } from "react";
import {
  getStudyCrewById,
  STUDY_CREW,
  type StudyCrewId,
} from "@/lib/studyCrew";

interface StudyCrewAvatarProps {
  memberId: StudyCrewId;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES: Record<NonNullable<StudyCrewAvatarProps["size"]>, string> = {
  sm: "h-7 w-7",
  md: "h-10 w-10",
  lg: "h-14 w-14",
};

export function StudyCrewAvatar({
  memberId,
  size = "md",
}: StudyCrewAvatarProps) {
  const sizeClass = SIZE_CLASSES[size];

  switch (memberId) {
    case "mochi":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className={`${sizeClass} shrink-0 drop-shadow-xs`}
        >
          <defs>
            <radialGradient id="mochiBody" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFB199" />
              <stop offset="65%" stopColor="#FF7A59" />
              <stop offset="100%" stopColor="#E15334" />
            </radialGradient>
          </defs>
          <path d="M16 26L13 13L25 19Z" fill="#FF7A59" />
          <path d="M48 26L51 13L39 19Z" fill="#FF7A59" />
          <rect x="10" y="15" width="44" height="40" rx="20" fill="url(#mochiBody)" />
          <ellipse cx="23" cy="24" rx="7" ry="3.5" fill="#FFFFFF" opacity="0.35" />
          <circle cx="24" cy="34" r="3" fill="#1F2937" />
          <circle cx="40" cy="34" r="3" fill="#1F2937" />
          <circle cx="25" cy="33" r="1" fill="#FFFFFF" />
          <circle cx="41" cy="33" r="1" fill="#FFFFFF" />
          <ellipse cx="19" cy="39" rx="3" ry="1.8" fill="#FCA5A5" opacity="0.7" />
          <ellipse cx="45" cy="39" rx="3" ry="1.8" fill="#FCA5A5" opacity="0.7" />
          <path
            d="M28 40Q32 44 36 40"
            fill="none"
            stroke="#1F2937"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case "pixel":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className={`${sizeClass} shrink-0 drop-shadow-xs`}
        >
          <defs>
            <linearGradient id="pixelBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="60%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <line x1="32" y1="7" x2="32" y2="15" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="7" r="3.5" fill="#93C5FD" />
          <rect x="10" y="15" width="44" height="40" rx="14" fill="url(#pixelBody)" />
          <rect x="16" y="24" width="32" height="17" rx="8" fill="#0F172A" />
          <circle cx="25" cy="32.5" r="3" fill="#38BDF8" />
          <circle cx="39" cy="32.5" r="3" fill="#38BDF8" />
          <path d="M27 46H37" stroke="#DBEAFE" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case "jelly":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className={`${sizeClass} shrink-0 drop-shadow-xs`}
        >
          <defs>
            <radialGradient id="jellyBody" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#DDD6FE" />
              <stop offset="55%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#6D28D9" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="33" r="22" fill="url(#jellyBody)" />
          <ellipse cx="23" cy="21" rx="7.5" ry="3.5" fill="#FFFFFF" opacity="0.4" />
          <circle cx="24.5" cy="33" r="2.8" fill="#1F2937" />
          <circle cx="39.5" cy="33" r="2.8" fill="#1F2937" />
          <circle cx="25.5" cy="32" r="1" fill="#FFFFFF" />
          <circle cx="40.5" cy="32" r="1" fill="#FFFFFF" />
          <path
            d="M27 40C29 43 35 43 37 40"
            fill="none"
            stroke="#1F2937"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path d="M51 14L53 18L57 20L53 22L51 26L49 22L45 20L49 18Z" fill="#C4B5FD" />
        </svg>
      );

    case "sprout":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className={`${sizeClass} shrink-0 drop-shadow-xs`}
        >
          <defs>
            <radialGradient id="sproutBody" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="60%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </radialGradient>
          </defs>
          <path d="M32 18C32 11 39 7 45 9C44 15 39 18 32 18Z" fill="#34D399" />
          <path d="M32 18C32 11 25 7 19 9C20 15 25 18 32 18Z" fill="#10B981" />
          <rect x="11" y="18" width="42" height="37" rx="19" fill="url(#sproutBody)" />
          <ellipse cx="23" cy="26" rx="7" ry="3" fill="#FFFFFF" opacity="0.35" />
          <circle cx="25" cy="35" r="2.8" fill="#064E3B" />
          <circle cx="39" cy="35" r="2.8" fill="#064E3B" />
          <path
            d="M28 42Q32 45.5 36 42"
            fill="none"
            stroke="#064E3B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case "nimbus":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className={`${sizeClass} shrink-0 drop-shadow-xs`}
        >
          <defs>
            <radialGradient id="nimbusBody" cx="35%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="60%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
          </defs>
          <ellipse cx="32" cy="11" rx="10" ry="2.8" fill="none" stroke="#FBBF24" strokeWidth="2.5" />
          <path
            d="M19 48H46C51 48 55 44 55 39C55 34.4 51.6 30.6 47.1 30.1C45.6 22.7 39.2 17 31.5 17C23.5 17 17 23 16 30.8C12 31.7 9 35.2 9 39.5C9 44.2 13.5 48 19 48Z"
            fill="url(#nimbusBody)"
          />
          <circle cx="25.5" cy="34" r="2.7" fill="#451A03" />
          <circle cx="38.5" cy="34" r="2.7" fill="#451A03" />
          <path
            d="M28 40Q32 43 36 40"
            fill="none"
            stroke="#451A03"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export function PocketTutorWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeCrewId, setActiveCrewId] = useState<StudyCrewId>("mochi");
  const [tipIndex, setTipIndex] = useState(0);

  const activeMember = getStudyCrewById(activeCrewId);
  const activeTip =
    activeMember.formulaTips[tipIndex % activeMember.formulaTips.length];

  function handleSelectMember(id: StudyCrewId) {
    setActiveCrewId(id);
    setTipIndex(0);
  }

  return (
    <div className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 sm:right-6 sm:bottom-6">
      {isOpen ? (
        <aside
          aria-label="Pocket Study Crew Mini-Assistant"
          onTouchStart={(e) => {
            const startY = e.touches[0]?.clientY;
            if (startY !== undefined) {
              e.currentTarget.dataset.touchStartY = String(startY);
            }
          }}
          onTouchEnd={(e) => {
            const startY = Number(e.currentTarget.dataset.touchStartY);
            const endY = e.changedTouches[0]?.clientY;
            if (
              Number.isFinite(startY) &&
              endY !== undefined &&
              endY - startY > 56
            ) {
              setIsOpen(false);
            }
          }}
          className="animate-message-in max-h-[min(80dvh,560px)] w-[calc(100vw-2rem)] max-w-sm overflow-y-auto overscroll-contain rounded-3xl border border-[#E5E7EB] bg-white p-4 shadow-[0_12px_40px_rgba(0,0,0,0.08)] sm:p-5"
        >
          {/* Mobile Touch Swipe Handle */}
          <div
            aria-hidden="true"
            className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-slate-200 sm:hidden"
          />

          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <StudyCrewAvatar memberId={activeMember.id} size="sm" />
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Pocket Study Crew
                </p>
                <p className="text-[11px] text-slate-500">
                  Tap any buddy for tips &amp; shortcuts
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Collapse Pocket Study Crew"
              className="inline-flex min-h-12 cursor-pointer items-center rounded-full border border-slate-200 bg-[#F8F9FB] px-3.5 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Minimize
            </button>
          </div>

          {/* 5 Crew Member Switcher */}
          <div
            role="group"
            aria-label="Choose a Study Crew companion"
            className="mt-3 grid grid-cols-5 gap-1.5"
          >
            {STUDY_CREW.map((member) => {
              const selected = member.id === activeMember.id;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => handleSelectMember(member.id)}
                  className={`flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-2xl border p-1.5 transition focus:outline-none focus:ring-2 ${member.ringClass} ${
                    selected
                      ? `${member.softBgClass} ${member.borderClass} shadow-2xs`
                      : "border-transparent bg-[#F8F9FB] hover:border-slate-200"
                  }`}
                >
                  <StudyCrewAvatar memberId={member.id} size="sm" />
                  <span className="mt-1 text-[10px] font-bold text-slate-800">
                    {member.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Crew Member Bento Detail */}
          <div
            className={`mt-3 rounded-2xl border p-3.5 ${activeMember.softBgClass} ${activeMember.borderClass}`}
          >
            <div className="flex items-start gap-3">
              <StudyCrewAvatar memberId={activeMember.id} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-extrabold text-slate-900">
                    {activeMember.name}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${activeMember.badgeClass}`}
                  >
                    {activeMember.role}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  {activeMember.tagline}
                </p>
              </div>
            </div>

            {/* Formula Tip & Focus Reminder */}
            <div className="mt-3 space-y-2 rounded-xl border border-white/80 bg-white p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold tracking-wide text-slate-500 uppercase">
                  Quick Formula Tip
                </span>
                {activeMember.formulaTips.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setTipIndex((prev) => prev + 1)}
                    className="inline-flex min-h-12 cursor-pointer items-center px-1.5 text-[11px] font-semibold text-slate-600 underline hover:text-slate-900"
                  >
                    Next tip
                  </button>
                )}
              </div>
              <p className="leading-relaxed font-medium text-slate-800">
                {activeTip}
              </p>
              <p className="border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                <strong className="text-slate-800">Focus Rule:</strong>{" "}
                {activeMember.focusReminder}
              </p>
            </div>

            {/* Jump to Subject Preset */}
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-[11px] font-semibold text-slate-600">
                Try {activeMember.recommendedSubject}
              </span>
              <Link
                href={`/playground?subject=${encodeURIComponent(activeMember.recommendedSubject)}`}
                onClick={() => setIsOpen(false)}
                className={`inline-flex min-h-12 items-center justify-center rounded-xl px-4 py-2 text-xs font-bold shadow-2xs transition ${activeMember.buttonClass}`}
              >
                Open Preset →
              </Link>
            </div>
          </div>
        </aside>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-expanded={isOpen}
          className="group flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-[#E5E7EB] bg-white py-2 pr-3.5 pl-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_34px_rgba(0,0,0,0.12)] active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-500/40 sm:gap-2.5 sm:pr-4"
        >
          <span className="flex -space-x-2">
            {STUDY_CREW.slice(0, 3).map((member) => (
              <span
                key={member.id}
                className="rounded-full bg-white ring-2 ring-white"
              >
                <StudyCrewAvatar memberId={member.id} size="sm" />
              </span>
            ))}
          </span>
          <span className="text-xs font-bold text-slate-900">
            <span className="sm:hidden">Crew</span>
            <span className="hidden sm:inline">Pocket Study Crew</span>
          </span>
          <span className="hidden rounded-full bg-[#F8F9FB] px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200 group-hover:bg-slate-100 sm:inline-flex">
            5 Buddies
          </span>
        </button>
      )}
    </div>
  );
}
