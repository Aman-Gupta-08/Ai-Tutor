"use client";

import Link from "next/link";
import { useState } from "react";
import { StudyCrewAvatar } from "@/components/StudyCrewAvatar";
import {
  getStudyCrewById,
  STUDY_CREW,
  type StudyCrewId,
} from "@/lib/studyCrew";

export { StudyCrewAvatar };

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
          <div
            aria-hidden="true"
            className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-slate-200 sm:hidden"
          />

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
