"use client";

import { useId } from "react";
import type { StudyCrewId } from "@/lib/studyCrew";

export interface StudyCrewAvatarProps {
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
  const gradientPrefix = useId();
  const gradientId = `${memberId}-${gradientPrefix}`;

  switch (memberId) {
    case "mochi":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className={`${sizeClass} shrink-0 drop-shadow-xs`}
        >
          <defs>
            <radialGradient id={gradientId} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFB199" />
              <stop offset="65%" stopColor="#FF7A59" />
              <stop offset="100%" stopColor="#E15334" />
            </radialGradient>
          </defs>
          <path d="M16 26L13 13L25 19Z" fill="#FF7A59" />
          <path d="M48 26L51 13L39 19Z" fill="#FF7A59" />
          <rect x="10" y="15" width="44" height="40" rx="20" fill={`url(#${gradientId})`} />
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
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="60%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <line x1="32" y1="7" x2="32" y2="15" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="7" r="3.5" fill="#93C5FD" />
          <rect x="10" y="15" width="44" height="40" rx="14" fill={`url(#${gradientId})`} />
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
            <radialGradient id={gradientId} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#DDD6FE" />
              <stop offset="55%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#6D28D9" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="33" r="22" fill={`url(#${gradientId})`} />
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
            <radialGradient id={gradientId} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="60%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </radialGradient>
          </defs>
          <path d="M32 18C32 11 39 7 45 9C44 15 39 18 32 18Z" fill="#34D399" />
          <path d="M32 18C32 11 25 7 19 9C20 15 25 18 32 18Z" fill="#10B981" />
          <rect x="11" y="18" width="42" height="37" rx="19" fill={`url(#${gradientId})`} />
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
            <radialGradient id={gradientId} cx="35%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="60%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
          </defs>
          <ellipse cx="32" cy="11" rx="10" ry="2.8" fill="none" stroke="#FBBF24" strokeWidth="2.5" />
          <path
            d="M19 48H46C51 48 55 44 55 39C55 34.4 51.6 30.6 47.1 30.1C45.6 22.7 39.2 17 31.5 17C23.5 17 17 23 16 30.8C12 31.7 9 35.2 9 39.5C9 44.2 13.5 48 19 48Z"
            fill={`url(#${gradientId})`}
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
