"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StudyCrewAvatar } from "@/components/StudyCrewAvatar";

const NAV_LINKS = [
  { href: "#how-it-works", label: "How It Works", isRoute: false },
  { href: "#subjects", label: "Subjects", isRoute: false },
  { href: "#live-demo", label: "Live Demo", isRoute: false },
  { href: "/playground", label: "Workspace", isRoute: true },
] as const;

export function HomeNavbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <>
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
            {NAV_LINKS.map((item) =>
              item.isRoute ? (
                <Link
                  key={item.label}
                  href={item.href}
                  className="inline-flex min-h-12 items-center px-1 transition hover:text-slate-950"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="inline-flex min-h-12 items-center px-1 transition hover:text-slate-950"
                >
                  {item.label}
                </a>
              )
            )}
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
              {NAV_LINKS.map((item) =>
                item.isRoute ? (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex min-h-12 items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-[#F8F9FB] hover:text-slate-900"
                  >
                    <span>{item.label}</span>
                    <span className="text-slate-400">→</span>
                  </Link>
                ) : (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex min-h-12 items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-[#F8F9FB] hover:text-slate-900"
                  >
                    <span>{item.label}</span>
                    <span className="text-slate-400">→</span>
                  </a>
                )
              )}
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
    </>
  );
}
