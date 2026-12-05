import type { SubjectDomain } from "./types";

export type StudyCrewId = "mochi" | "pixel" | "jelly" | "sprout" | "nimbus";

export type CrewModeKey =
  | "tutor_me"
  | "visual_trace"
  | "quiz_me"
  | "explain_back"
  | "focus_guardian";

export interface StudyCrewMember {
  id: StudyCrewId;
  name: string;
  role: string;
  modeKey: CrewModeKey;
  modeLabel: string;
  accentName: "Coral" | "Cobalt Blue" | "Lavender" | "Mint Green" | "Amber";
  hex: string;
  softBgClass: string;
  borderClass: string;
  badgeClass: string;
  buttonClass: string;
  ringClass: string;
  tagline: string;
  formulaTips: readonly string[];
  focusReminder: string;
  recommendedSubject: Exclude<SubjectDomain, "Custom Notes">;
}

export const STUDY_CREW: readonly StudyCrewMember[] = [
  {
    id: "mochi",
    name: "Mochi",
    role: "Socratic Guide",
    modeKey: "tutor_me",
    modeLabel: "Tutor Me",
    accentName: "Coral",
    hex: "#FF7A59",
    softBgClass: "bg-[#FFF1EC]",
    borderClass: "border-[#FFD5C8]",
    badgeClass: "bg-[#FFE6DE] text-[#C84B2C]",
    buttonClass: "bg-[#FF7A59] hover:bg-[#EB6544] text-white",
    ringClass: "ring-[#FF7A59]/30",
    tagline:
      "Asks sharp, friendly Socratic questions and never spoils the final answer.",
    formulaTips: [
      "Binary Search: Always check mid = Math.floor((low + high) / 2) while low <= high.",
      "Boundary rule: If array[mid] < target, raise low = mid + 1; if greater, lower high = mid - 1.",
    ],
    focusReminder:
      "State your starting bounds first—explaining why each boundary moves proves real mastery.",
    recommendedSubject: "DSA & Coding",
  },
  {
    id: "pixel",
    name: "Pixel",
    role: "AlgoVision Trace Bot",
    modeKey: "visual_trace",
    modeLabel: "Code & Logic Coach",
    accentName: "Cobalt Blue",
    hex: "#2563EB",
    softBgClass: "bg-blue-50",
    borderClass: "border-blue-200",
    badgeClass: "bg-blue-100 text-blue-800",
    buttonClass: "bg-blue-600 hover:bg-blue-700 text-white",
    ringClass: "ring-blue-500/30",
    tagline:
      "Drives step-by-step array pointers, equation shifts, and visual playback.",
    formulaTips: [
      "Physics: Resolve F_net = F_applied - F_friction before computing a = F_net / m.",
      "Binary Search trace on 31: mid jumps 4 (23) -> 6 (38) -> 5 (31) in 3 inspections.",
    ],
    focusReminder:
      "Spoiler Guard keeps visual playback locked until your 3-turn attempt wraps up!",
    recommendedSubject: "Physics",
  },
  {
    id: "jelly",
    name: "Jelly",
    role: "Quiz & Hint Coach",
    modeKey: "quiz_me",
    modeLabel: "Quiz Me",
    accentName: "Lavender",
    hex: "#8B5CF6",
    softBgClass: "bg-violet-50",
    borderClass: "border-violet-200",
    badgeClass: "bg-violet-100 text-violet-800",
    buttonClass: "bg-violet-600 hover:bg-violet-700 text-white",
    ringClass: "ring-violet-500/30",
    tagline:
      "Crafts targeted Hint 1 & Hint 2 nudges around your exact missing checkpoint.",
    formulaTips: [
      "Quadratic Discriminant: D = b^2 - 4ac (> 0 means 2 real roots, = 0 means 1, < 0 means complex).",
      "Stoichiometry: Convert given quantities to moles and compare against balanced coefficients.",
    ],
    focusReminder:
      "You get 2 progressive hints per run (or 1 if you use a Turn-1 clarifying question).",
    recommendedSubject: "Mathematics",
  },
  {
    id: "sprout",
    name: "Sprout",
    role: "Feynman-Check Buddy",
    modeKey: "explain_back",
    modeLabel: "Explain Back",
    accentName: "Mint Green",
    hex: "#10B981",
    softBgClass: "bg-emerald-50",
    borderClass: "border-emerald-200",
    badgeClass: "bg-emerald-100 text-emerald-800",
    buttonClass: "bg-emerald-600 hover:bg-emerald-700 text-white",
    ringClass: "ring-emerald-500/30",
    tagline:
      "Listens carefully while you teach concepts back in your own plain words.",
    formulaTips: [
      "Cellular Respiration: Glycolysis (2 ATP) -> Krebs (2 ATP + NADH/FADH2) -> ETC + O2 (~26-34 ATP).",
      "Rain Shadow: Moist air cools adiabatically on windward rise; dry air warms on leeward descent.",
    ],
    focusReminder:
      "If you can explain every checkpoint without jargon, you've truly learned it!",
    recommendedSubject: "Biology",
  },
  {
    id: "nimbus",
    name: "Nimbus",
    role: "Focus & Summary Guardian",
    modeKey: "focus_guardian",
    modeLabel: "Study Guardian",
    accentName: "Amber",
    hex: "#F59E0B",
    softBgClass: "bg-amber-50",
    borderClass: "border-amber-200",
    badgeClass: "bg-amber-100 text-amber-900",
    buttonClass: "bg-amber-500 hover:bg-amber-600 text-white",
    ringClass: "ring-amber-500/30",
    tagline:
      "Enforces the 3-turn cap, blocks off-topic drift, and issues your Understanding Summary.",
    formulaTips: [
      "History Cause -> Effect: Agricultural surplus + coal/iron + Watt steam engine -> factory urbanization.",
      "Chemistry Conservation: Limiting reactant caps theoretical yield; subtract used moles for excess.",
    ],
    focusReminder:
      "Stay focused on your study work! Off-topic chatter spends a turn without unlocking hints.",
    recommendedSubject: "History",
  },
];

export function getStudyCrewById(id: StudyCrewId): StudyCrewMember {
  return STUDY_CREW.find((member) => member.id === id) ?? STUDY_CREW[0];
}
