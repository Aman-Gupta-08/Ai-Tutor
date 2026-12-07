"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import type { SubjectDomain } from "@/lib/types";

const STARTING_SUBJECTS: readonly Exclude<SubjectDomain, "Custom Notes">[] = [
  "DSA & Coding",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
  "Geography",
];

const STUDENT_SESSION_STORAGE_KEY = "studyforge_student_session";
const GUEST_ID_STORAGE_KEY = "studyforge_guest_id";

type AuthMode = "signup" | "signin";

interface StoredStudentSession {
  userId?: string;
  name: string;
  email: string;
  preferredSubject: Exclude<SubjectDomain, "Custom Notes">;
  isGuest: boolean;
  updatedAt: string;
}

function getOrCreateGuestUserId(): string {
  if (typeof window === "undefined") {
    return "guest_local";
  }
  try {
    const existing = window.localStorage.getItem(GUEST_ID_STORAGE_KEY)?.trim();
    if (existing) {
      return existing;
    }
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `guest_${crypto.randomUUID()}`
        : `guest_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(GUEST_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return "guest_local";
  }
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
}

const VALUE_BULLETS: readonly string[] = [
  "Add any topic + optional notes",
  "Visual Whiteboard explanations on demand",
  "3 progressive hints + similar practice questions",
];

function BrandLogoMark() {
  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-[#1E5641] text-white shadow-sm">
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

function saveStudentSession(session: StoredStudentSession): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(
      STUDENT_SESSION_STORAGE_KEY,
      JSON.stringify(session)
    );
  } catch {
    // Ignore localStorage failures in restricted browser modes
  }
}

function readStoredStudentSession(): StoredStudentSession | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STUDENT_SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<StoredStudentSession>;
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    const subject = STARTING_SUBJECTS.includes(
      parsed.preferredSubject as Exclude<SubjectDomain, "Custom Notes">
    )
      ? (parsed.preferredSubject as Exclude<SubjectDomain, "Custom Notes">)
      : "DSA & Coding";

    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      email: typeof parsed.email === "string" ? parsed.email : "",
      preferredSubject: subject,
      isGuest: Boolean(parsed.isGuest),
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function deriveGreetingName(nameInput: string, emailInput: string): string {
  const cleanedName = nameInput.trim();
  if (cleanedName) {
    return cleanedName;
  }
  const localPart = emailInput.trim().split("@")[0] ?? "";
  if (!localPart) {
    return "Student";
  }
  return localPart.charAt(0).toUpperCase() + localPart.slice(1);
}

export default function LoginOnboardingPage() {
  const router = useRouter();

  const [authMode, setAuthMode] = useState<AuthMode>("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [preferredSubject, setPreferredSubject] =
    useState<Exclude<SubjectDomain, "Custom Notes">>("DSA & Coding");

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const saved = readStoredStudentSession();
    if (!saved) {
      return;
    }
    setPreferredSubject(saved.preferredSubject);
    if (!saved.isGuest && saved.name) {
      setName(saved.name);
    }
    if (!saved.isGuest && saved.email) {
      setEmail(saved.email);
    }
  }, []);

  function navigateToStudy(subject: Exclude<SubjectDomain, "Custom Notes">) {
    router.push(`/study?subject=${encodeURIComponent(subject)}`);
  }

  function validateForm(): FormErrors {
    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (authMode === "signup" && trimmedName.length < 2) {
      nextErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }
    return nextErrors;
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateForm();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    const resolvedName = deriveGreetingName(name, email);
    const cleanedEmail = email.trim();

    saveStudentSession({
      userId: cleanedEmail.toLowerCase(),
      name: resolvedName,
      email: cleanedEmail,
      preferredSubject,
      isGuest: false,
      updatedAt: new Date().toISOString(),
    });

    navigateToStudy(preferredSubject);
  }

  function handleContinueAsGuest() {
    setIsSubmitting(true);
    saveStudentSession({
      userId: getOrCreateGuestUserId(),
      name: name.trim() || "Guest Learner",
      email: "",
      preferredSubject,
      isGuest: true,
      updatedAt: new Date().toISOString(),
    });

    navigateToStudy(preferredSubject);
  }

  return (
    <div className="min-h-screen bg-[#F3F9F6] text-[#14241E] lg:grid lg:grid-cols-12">
      {/* Left Panel: Deep Forest Emerald */}
      <aside className="relative flex flex-col justify-between bg-[#133A2C] px-6 py-10 text-white sm:px-10 lg:col-span-5 lg:px-12 lg:py-12">
        {/* Subtle Decorative Sage Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(156,226,195,0.14),transparent_48%),radial-gradient(circle_at_90%_85%,rgba(36,122,87,0.32),transparent_50%)]"
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <BrandLogoMark />
              <div>
                <span className="block text-lg font-extrabold tracking-tight text-white">
                  StudyForge AI
                </span>
                <span className="block text-[11px] font-semibold tracking-wide text-[#9CE2C3]">
                  Whiteboard &amp; 3-Hint Tutor
                </span>
              </div>
            </Link>

            <Link
              href="/"
              className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#E8F5EF] transition-colors hover:bg-white/20"
            >
              &lt;- Back Home
            </Link>
          </div>

          <div className="mt-10 lg:mt-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#1E5641] px-3.5 py-1 text-xs font-bold text-[#9CE2C3]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#9CE2C3]" />
              Zero-Friction Study Onboarding
            </span>

            <h1 className="mt-5 text-3xl font-extrabold leading-[1.14] tracking-tight text-white sm:text-4xl">
              Your personal Whiteboard &amp; Socratic AI Tutor — grounded in
              your notes.
            </h1>

            <ul className="mt-8 space-y-4">
              {VALUE_BULLETS.map((bullet) => (
                <li key={bullet} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#247A57] text-[#E8F5EF]">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3.5 8.2L6.6 11.2L12.5 5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="text-sm font-medium leading-relaxed text-[#E8F5EF] sm:text-base">
                    {bullet}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Testimonial Card */}
        <div className="relative z-10 mt-10 rounded-3xl border border-white/15 bg-[#1E5641]/90 p-6 shadow-lg backdrop-blur-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#133A2C] px-3 py-1 text-[11px] font-bold text-[#9CE2C3]">
              Student Story · DSA &amp; Calculus
            </span>
            <span className="text-xs font-bold text-[#FDF6E9]">
              5.0 / 5 Mastery Loop
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#E8F5EF]">
            &ldquo;Having the Whiteboard dry-run next to 3 targeted hints
            changed how I study. I actually trace edge cases on my own now
            instead of skimming answers.&rdquo;
          </p>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#9CE2C3] text-xs font-extrabold text-[#133A2C]">
              NP
            </div>
            <div>
              <p className="text-xs font-bold text-white">Neha Patel</p>
              <p className="text-[11px] text-[#B9D3C7]">
                B.S. Computer Science · Junior
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Panel: Clean White Card on Soft Mint (#F3F9F6) */}
      <main className="flex items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7 lg:px-12 lg:py-12">
        <div className="w-full max-w-xl rounded-3xl border border-[#D7E8E0] bg-white p-6 shadow-[0_20px_50px_rgba(19,58,44,0.08)] sm:p-9">
          {/* Mode Switcher Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D7E8E0] pb-5">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[#14241E]">
                {authMode === "signup"
                  ? "Create Free Account"
                  : "Sign In to StudyForge"}
              </h2>
              <p className="mt-1 text-sm text-[#4B6158]">
                Pick a starting subject or jump straight into the live sandbox.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Authentication Mode"
              className="inline-flex rounded-full border border-[#D7E8E0] bg-[#EDF6F2] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={authMode === "signup"}
                onClick={() => {
                  setAuthMode("signup");
                  setErrors({});
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  authMode === "signup"
                    ? "bg-[#133A2C] text-white"
                    : "text-[#4B6158] hover:text-[#14241E]"
                }`}
              >
                Create Free
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authMode === "signin"}
                onClick={() => {
                  setAuthMode("signin");
                  setErrors({});
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  authMode === "signin"
                    ? "bg-[#133A2C] text-white"
                    : "text-[#4B6158] hover:text-[#14241E]"
                }`}
              >
                Sign In
              </button>
            </div>
          </div>

          {/* Starting Subject Selector Pills */}
          <div className="mt-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#247A57]">
                Choose Starting Subject
              </span>
              <span className="text-xs font-semibold text-[#4B6158]">
                Opens directly on example question
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {STARTING_SUBJECTS.map((subject) => {
                const isSelected = preferredSubject === subject;
                return (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => setPreferredSubject(subject)}
                    aria-pressed={isSelected}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                      isSelected
                        ? "border-[#133A2C] bg-[#133A2C] text-white shadow-xs"
                        : "border-[#D7E8E0] bg-[#F3F9F6] text-[#14241E] hover:border-[#247A57] hover:bg-[#EDF6F2]"
                    }`}
                  >
                    {subject}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Account Form */}
          <form onSubmit={handleFormSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="student-name"
                className="block text-xs font-bold text-[#14241E]"
              >
                Full Name{" "}
                {authMode === "signin" && (
                  <span className="font-normal text-[#667C73]">(Optional)</span>
                )}
              </label>
              <input
                id="student-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) {
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                placeholder="e.g., Aman Gupta"
                aria-invalid={Boolean(errors.name)}
                className="mt-1.5 w-full rounded-xl border border-[#D7E8E0] bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#14241E] placeholder-[#667C73] transition-colors focus:border-[#247A57] focus:outline-none focus:ring-2 focus:ring-[#247A57]/20"
              />
              {errors.name && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-rose-700">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-email"
                className="block text-xs font-bold text-[#14241E]"
              >
                Email Address
              </label>
              <input
                id="student-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) {
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                placeholder="you@university.edu"
                aria-invalid={Boolean(errors.email)}
                className="mt-1.5 w-full rounded-xl border border-[#D7E8E0] bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#14241E] placeholder-[#667C73] transition-colors focus:border-[#247A57] focus:outline-none focus:ring-2 focus:ring-[#247A57]/20"
              />
              {errors.email && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-rose-700">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-password"
                className="block text-xs font-bold text-[#14241E]"
              >
                Password
              </label>
              <input
                id="student-password"
                name="password"
                type="password"
                autoComplete={
                  authMode === "signup" ? "new-password" : "current-password"
                }
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                placeholder="Minimum 6 characters"
                aria-invalid={Boolean(errors.password)}
                className="mt-1.5 w-full rounded-xl border border-[#D7E8E0] bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#14241E] placeholder-[#667C73] transition-colors focus:border-[#247A57] focus:outline-none focus:ring-2 focus:ring-[#247A57]/20"
              />
              {errors.password && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-rose-700">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="sf-btn-primary mt-2 flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold disabled:opacity-60"
            >
              {authMode === "signup"
                ? `Create Free Account & Study ${preferredSubject}`
                : `Sign In & Open ${preferredSubject}`}
              <span aria-hidden="true">-&gt;</span>
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#D7E8E0]" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#667C73]">
              Or Instant Access
            </span>
            <div className="h-px flex-1 bg-[#D7E8E0]" />
          </div>

          {/* Guest / Instant Study Sandbox CTA */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleContinueAsGuest}
            className="sf-btn-secondary flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#247A57]/40 bg-[#E8F5EF] px-6 py-3.5 text-sm font-extrabold text-[#133A2C] hover:border-[#133A2C] hover:bg-[#D7E8E0]/60 disabled:opacity-60"
          >
            Continue as Guest / Instant Study Sandbox
          </button>

          <p className="mt-4 text-center text-xs text-[#4B6158]">
            Instant guest mode saves your chosen subject (
            <strong className="font-bold text-[#133A2C]">
              {preferredSubject}
            </strong>
            ) locally with zero signup required.
          </p>
        </div>
      </main>
    </div>
  );
}
