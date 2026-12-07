"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createInitialRunState } from "@/lib/stateMachine";
import {
  buildWhiteboardFromCard,
  DEFAULT_SUBJECT_CARD,
  getDefaultExampleForSubject,
} from "@/lib/subjects";
import type {
  ConceptCardData,
  RunState,
  SubjectDomain,
  WhiteboardData,
} from "@/lib/types";

export const STUDENT_SESSION_STORAGE_KEY = "studyforge_student_session";
export const STUDENT_PROFILE_STORAGE_KEY = "studyforge_student_profile";
export const CUSTOM_TOPICS_STORAGE_KEY = "studyforge_custom_topics";
export const ACTIVE_SESSION_STORAGE_KEY = "studyforge_active_session";
export const HYBRID_STUDY_STORAGE_KEY = "studyforge_hybrid_study_state";
const GUEST_ID_STORAGE_KEY = "studyforge_guest_id";

const SUBJECT_PILLS: readonly Exclude<SubjectDomain, "Custom Notes">[] = [
  "DSA & Coding",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
  "Geography",
];

export type SyncStatus = "idle" | "syncing" | "synced" | "local-only";

export interface StoredCustomTopicEntry {
  topic: ConceptCardData;
  userNotes: string;
  savedAt: string;
}

export interface HybridActiveSession {
  selectedSubject: SubjectDomain;
  activeTopic: ConceptCardData;
  userNotes: string;
  runState: RunState;
  whiteboardData: WhiteboardData | null;
  isWhiteboardOpen: boolean;
  isAiGeneratedBoard: boolean;
  updatedAt: string;
}

export interface StudentProfileState {
  userId: string;
  name: string;
  email: string;
  isGuest: boolean;
}

interface StoredHybridStudyState {
  userId: string;
  email: string;
  customTopics: StoredCustomTopicEntry[];
  activeSession: HybridActiveSession;
  dirty: boolean;
}

interface StoredStudentSessionShape {
  userId?: string;
  name?: string;
  email?: string;
  preferredSubject?: Exclude<SubjectDomain, "Custom Notes">;
  isGuest?: boolean;
}

interface StudyDataRowPayload {
  user_id: string;
  email: string | null;
  custom_topics: unknown[];
  active_session: Record<string, unknown>;
  updated_at: string;
}

interface SyncApiGetResponse {
  ok?: boolean;
  success?: boolean;
  synced?: boolean;
  localOnly?: boolean;
  message?: string;
  record?: StudyDataRowPayload | null;
  data?:
    | StudyDataRowPayload
    | {
        userId?: string;
        synced?: boolean;
        localOnly?: boolean;
        record?: StudyDataRowPayload | null;
      }
    | null;
}

interface SyncApiPostResponse {
  ok?: boolean;
  success?: boolean;
  synced?: boolean;
  localOnly?: boolean;
  message?: string;
  updatedAt?: string;
  data?: {
    synced?: boolean;
    localOnly?: boolean;
    updatedAt?: string;
  } | null;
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

export function resolveSubjectFromString(
  candidate: string | null | undefined
): Exclude<SubjectDomain, "Custom Notes"> | null {
  if (!candidate) {
    return null;
  }
  return (
    SUBJECT_PILLS.find(
      (subj) => subj.toLowerCase() === candidate.trim().toLowerCase()
    ) ?? null
  );
}

function isValidConceptCard(raw: unknown): raw is ConceptCardData {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return false;
  }
  const obj = raw as Record<string, unknown>;
  return (
    typeof obj.id === "string" &&
    typeof obj.title === "string" &&
    typeof obj.practiceQuestion === "string" &&
    typeof obj.referenceSolution === "string" &&
    Array.isArray(obj.learningNotes) &&
    Array.isArray(obj.checkpoints)
  );
}

function parseCustomTopicsArray(raw: unknown): StoredCustomTopicEntry[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const parsed: StoredCustomTopicEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      continue;
    }
    const entry = item as Record<string, unknown>;
    if (!isValidConceptCard(entry.topic)) {
      continue;
    }
    parsed.push({
      topic: entry.topic,
      userNotes: typeof entry.userNotes === "string" ? entry.userNotes : "",
      savedAt:
        typeof entry.savedAt === "string"
          ? entry.savedAt
          : new Date().toISOString(),
    });
  }
  return parsed.slice(0, 25);
}

function parseActiveSession(raw: unknown): HybridActiveSession | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (!isValidConceptCard(obj.activeTopic)) {
    return null;
  }

  const runCandidate = obj.runState as Partial<RunState> | undefined;
  const runState: RunState =
    runCandidate &&
    typeof runCandidate === "object" &&
    typeof runCandidate.turnCount === "number" &&
    typeof runCandidate.hintCount === "number" &&
    Array.isArray(runCandidate.messages)
      ? {
          turnCount: runCandidate.turnCount,
          hintCount: runCandidate.hintCount,
          hintsUsed:
            typeof runCandidate.hintsUsed === "number"
              ? runCandidate.hintsUsed
              : runCandidate.hintCount,
          clarificationUsed: Boolean(runCandidate.clarificationUsed),
          isCompleted: Boolean(runCandidate.isCompleted),
          autoRevealed: Boolean(runCandidate.autoRevealed),
          activeAction: runCandidate.activeAction ?? "solve",
          whiteboard: runCandidate.whiteboard ?? null,
          messages: runCandidate.messages,
          summary: runCandidate.summary ?? null,
        }
      : createInitialRunState("solve");

  const selectedSubject: SubjectDomain =
    typeof obj.selectedSubject === "string"
      ? (obj.selectedSubject as SubjectDomain)
      : obj.activeTopic.subject ?? "DSA & Coding";

  return {
    selectedSubject,
    activeTopic: obj.activeTopic,
    userNotes: typeof obj.userNotes === "string" ? obj.userNotes : "",
    runState,
    whiteboardData:
      (obj.whiteboardData as WhiteboardData | null | undefined) ??
      obj.activeTopic.whiteboard ??
      buildWhiteboardFromCard(obj.activeTopic),
    isWhiteboardOpen:
      typeof obj.isWhiteboardOpen === "boolean" ? obj.isWhiteboardOpen : true,
    isAiGeneratedBoard: Boolean(obj.isAiGeneratedBoard),
    updatedAt:
      typeof obj.updatedAt === "string"
        ? obj.updatedAt
        : new Date().toISOString(),
  };
}

function mergeCustomTopics(
  localList: StoredCustomTopicEntry[],
  cloudList: StoredCustomTopicEntry[]
): StoredCustomTopicEntry[] {
  const seen = new Map<string, StoredCustomTopicEntry>();
  for (const item of [...localList, ...cloudList]) {
    if (!seen.has(item.topic.id)) {
      seen.set(item.topic.id, item);
    }
  }
  return Array.from(seen.values()).slice(0, 25);
}

function readLocalStudySnapshot(expectedUserId?: string): StoredHybridStudyState | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(HYBRID_STUDY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredHybridStudyState>;
      const activeSession = parseActiveSession(parsed?.activeSession);
      if (parsed && typeof parsed.userId === "string" && activeSession) {
        return {
          userId: parsed.userId,
          email: typeof parsed.email === "string" ? parsed.email : "",
          customTopics: parseCustomTopicsArray(parsed.customTopics),
          activeSession,
          dirty: Boolean(parsed.dirty),
        };
      }
    }

    // Fallback reconstruction from explicit modular keys
    const rawProfile = window.localStorage.getItem(STUDENT_PROFILE_STORAGE_KEY);
    const rawSession = window.localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    const rawTopics = window.localStorage.getItem(CUSTOM_TOPICS_STORAGE_KEY);
    if (!rawSession) {
      return null;
    }
    const profileObj = rawProfile
      ? (JSON.parse(rawProfile) as Partial<StudentProfileState>)
      : null;
    const resolvedUserId =
      typeof profileObj?.userId === "string"
        ? profileObj.userId
        : expectedUserId ?? "";
    const activeSession = parseActiveSession(JSON.parse(rawSession));
    if (!resolvedUserId || !activeSession) {
      return null;
    }
    return {
      userId: resolvedUserId,
      email: typeof profileObj?.email === "string" ? profileObj.email : "",
      customTopics: rawTopics
        ? parseCustomTopicsArray(JSON.parse(rawTopics))
        : [],
      activeSession,
      dirty: false,
    };
  } catch {
    return null;
  }
}

function writeLocalStudySnapshot(
  snapshot: StoredHybridStudyState,
  profile?: StudentProfileState
): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(
      CUSTOM_TOPICS_STORAGE_KEY,
      JSON.stringify(snapshot.customTopics)
    );
    window.localStorage.setItem(
      ACTIVE_SESSION_STORAGE_KEY,
      JSON.stringify(snapshot.activeSession)
    );
    if (profile && profile.userId) {
      window.localStorage.setItem(
        STUDENT_PROFILE_STORAGE_KEY,
        JSON.stringify(profile)
      );
    }
    window.localStorage.setItem(
      HYBRID_STUDY_STORAGE_KEY,
      JSON.stringify(snapshot)
    );
  } catch {
    // Ignore localStorage quota/privacy errors gracefully
  }
}

export function useHybridStudySync() {
  const router = useRouter();

  // Deterministic SSR defaults so hydration never mismatches
  const [studentProfile, setStudentProfile] = useState<StudentProfileState>({
    userId: "",
    name: "Learner",
    email: "",
    isGuest: true,
  });

  const [selectedSubject, setSelectedSubject] =
    useState<SubjectDomain>("DSA & Coding");
  const [activeTopic, setActiveTopic] =
    useState<ConceptCardData>(DEFAULT_SUBJECT_CARD);
  const [userNotes, setUserNotes] = useState("");
  const [runState, setRunState] = useState<RunState>(() =>
    createInitialRunState("solve")
  );
  const [whiteboardData, setWhiteboardData] = useState<WhiteboardData | null>(
    () =>
      DEFAULT_SUBJECT_CARD.whiteboard ??
      buildWhiteboardFromCard(DEFAULT_SUBJECT_CARD)
  );
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(true);
  const [isAiGeneratedBoard, setIsAiGeneratedBoard] = useState(false);
  const [customTopics, setCustomTopics] = useState<StoredCustomTopicEntry[]>(
    []
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [lastSyncMessage, setLastSyncMessage] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [hasHydrated, setHasHydrated] = useState(false);

  const dirtyRef = useRef(false);
  const skipNextPersistRef = useRef(false);
  const latestSnapshotRef = useRef<StoredHybridStudyState | null>(null);
  const studentProfileRef = useRef<StudentProfileState>(studentProfile);
  studentProfileRef.current = studentProfile;

  // Build up-to-date snapshot ref for listeners & keepalive flushes
  latestSnapshotRef.current = studentProfile.userId
    ? {
        userId: studentProfile.userId,
        email: studentProfile.email,
        customTopics,
        activeSession: {
          selectedSubject,
          activeTopic,
          userNotes,
          runState,
          whiteboardData,
          isWhiteboardOpen,
          isAiGeneratedBoard,
          updatedAt: new Date().toISOString(),
        },
        dirty: dirtyRef.current,
      }
    : null;

  const markLocalDirty = useCallback(
    (snapshot: StoredHybridStudyState) => {
      latestSnapshotRef.current = snapshot;
      writeLocalStudySnapshot(snapshot, studentProfileRef.current);
    },
    []
  );

  const syncNow = useCallback(
    async (
      options: { keepalive?: boolean; useBeacon?: boolean; manual?: boolean } = {}
    ) => {
      const snapshot = latestSnapshotRef.current;
      if (!snapshot || !snapshot.userId) {
        return false;
      }

      const syncTimestamp = new Date().toISOString();
      const payloadJson = JSON.stringify({
        userId: snapshot.userId,
        email: snapshot.email || null,
        customTopics: snapshot.customTopics,
        activeSession: snapshot.activeSession,
        updatedAt: syncTimestamp,
      });

      if (
        options.useBeacon &&
        typeof navigator !== "undefined" &&
        typeof navigator.sendBeacon === "function"
      ) {
        const queued = navigator.sendBeacon(
          "/api/sync-study",
          new Blob([payloadJson], { type: "text/plain;charset=UTF-8" })
        );
        if (queued) {
          return true;
        }
      }

      setSyncStatus("syncing");
      if (options.manual) {
        setLastSyncMessage(null);
      }
      try {
        const response = await fetch("/api/sync-study", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payloadJson,
          keepalive: Boolean(options.keepalive),
        });

        if (!response.ok) {
          setSyncStatus(response.status === 503 ? "local-only" : "idle");
          if (options.manual) {
            setLastSyncMessage(
              "Saved locally; could not reach Supabase right now."
            );
          }
          return false;
        }

        const result = (await response
          .json()
          .catch(() => null)) as SyncApiPostResponse | null;
        const isLocalOnly = Boolean(
          result?.localOnly ||
            result?.synced === false ||
            result?.data?.localOnly ||
            result?.data?.synced === false
        );

        if (isLocalOnly) {
          setSyncStatus("local-only");
          setLastSyncMessage(
            result?.message ??
              "Saved locally; run schema SQL in Supabase to enable cloud sync."
          );
          return false;
        }

        dirtyRef.current = false;
        markLocalDirty({ ...snapshot, dirty: false });
        setSyncStatus("synced");
        setLastSyncedAt(
          result?.updatedAt ?? result?.data?.updatedAt ?? syncTimestamp
        );
        setLastSyncMessage(options.manual ? "Synced to Supabase Cloud ✓" : null);
        return true;
      } catch {
        if (
          options.keepalive &&
          typeof navigator !== "undefined" &&
          typeof navigator.sendBeacon === "function"
        ) {
          navigator.sendBeacon(
            "/api/sync-study",
            new Blob([payloadJson], { type: "text/plain;charset=UTF-8" })
          );
        }
        setSyncStatus("local-only");
        if (options.manual) {
          setLastSyncMessage("Saved locally; network unavailable for cloud sync.");
        }
        return false;
      }
    },
    [markLocalDirty]
  );

  // Hydrate from localStorage + background Supabase fetch on mount
  useEffect(() => {
    let resolvedUserId = "";
    let resolvedName = "Learner";
    let resolvedEmail = "";
    let resolvedIsGuest = true;
    let preferredSubject: Exclude<SubjectDomain, "Custom Notes"> | null = null;

    try {
      const rawSession = window.localStorage.getItem(
        STUDENT_SESSION_STORAGE_KEY
      );
      if (rawSession) {
        const parsed = JSON.parse(rawSession) as StoredStudentSessionShape;
        resolvedName = parsed.name?.trim() || "Learner";
        resolvedEmail = parsed.email?.trim() || "";
        resolvedIsGuest = Boolean(parsed.isGuest);
        preferredSubject = resolveSubjectFromString(parsed.preferredSubject);
        resolvedUserId =
          parsed.userId?.trim() ||
          (resolvedEmail ? resolvedEmail.toLowerCase() : getOrCreateGuestUserId());
      } else {
        resolvedUserId = getOrCreateGuestUserId();
      }
    } catch {
      resolvedUserId = getOrCreateGuestUserId();
    }

    const hydratedProfile: StudentProfileState = {
      userId: resolvedUserId,
      name: resolvedName,
      email: resolvedEmail,
      isGuest: resolvedIsGuest,
    };
    studentProfileRef.current = hydratedProfile;
    setStudentProfile(hydratedProfile);
    try {
      window.localStorage.setItem(
        STUDENT_PROFILE_STORAGE_KEY,
        JSON.stringify(hydratedProfile)
      );
    } catch {
      // Ignore storage errors
    }

    const querySubject = resolveSubjectFromString(
      new URLSearchParams(window.location.search).get("subject")
    );

    const localSnapshot = readLocalStudySnapshot(resolvedUserId);
    const matchesUser =
      localSnapshot !== null && localSnapshot.userId === resolvedUserId;

    skipNextPersistRef.current = true;

    if (matchesUser && localSnapshot) {
      setCustomTopics(localSnapshot.customTopics);
      dirtyRef.current = localSnapshot.dirty;

      if (querySubject) {
        const defaultTopic = getDefaultExampleForSubject(querySubject);
        setSelectedSubject(querySubject);
        setActiveTopic(defaultTopic);
        setUserNotes("");
        setRunState(createInitialRunState("solve"));
        setWhiteboardData(
          defaultTopic.whiteboard ?? buildWhiteboardFromCard(defaultTopic)
        );
        setIsWhiteboardOpen(true);
        setIsAiGeneratedBoard(false);
      } else {
        const s = localSnapshot.activeSession;
        setSelectedSubject(s.selectedSubject);
        setActiveTopic(s.activeTopic);
        setUserNotes(s.userNotes);
        setRunState(s.runState);
        setWhiteboardData(s.whiteboardData);
        setIsWhiteboardOpen(s.isWhiteboardOpen);
        setIsAiGeneratedBoard(s.isAiGeneratedBoard);
      }
    } else {
      const initialSubject = querySubject ?? preferredSubject;
      if (initialSubject && initialSubject !== "DSA & Coding") {
        const defaultTopic = getDefaultExampleForSubject(initialSubject);
        setSelectedSubject(initialSubject);
        setActiveTopic(defaultTopic);
        setWhiteboardData(
          defaultTopic.whiteboard ?? buildWhiteboardFromCard(defaultTopic)
        );
      }
    }

    setHasHydrated(true);

    // Non-blocking background cloud hydration from Supabase
    let cancelled = false;
    async function fetchCloudStudyData() {
      try {
        const response = await fetch(
          `/api/sync-study?userId=${encodeURIComponent(resolvedUserId)}`
        );
        if (!response.ok || cancelled) {
          if (!cancelled && response.status === 503) {
            setSyncStatus("local-only");
          }
          return;
        }
        const payload = (await response.json()) as SyncApiGetResponse;
        const nestedData =
          payload.data &&
          typeof payload.data === "object" &&
          !Array.isArray(payload.data)
            ? payload.data
            : null;
        const isLocalOnly = Boolean(
          payload.localOnly ||
            payload.synced === false ||
            (nestedData &&
              "localOnly" in nestedData &&
              nestedData.localOnly) ||
            (nestedData &&
              "synced" in nestedData &&
              nestedData.synced === false)
        );
        if (isLocalOnly || cancelled) {
          if (!cancelled && isLocalOnly) {
            setSyncStatus("local-only");
            if (typeof payload.message === "string") {
              setLastSyncMessage(payload.message);
            }
          }
          return;
        }
        const record =
          payload.record ??
          (nestedData && "user_id" in nestedData
            ? (nestedData as StudyDataRowPayload)
            : nestedData && "record" in nestedData
              ? (nestedData.record ?? null)
              : null);
        if (!record || cancelled) {
          setSyncStatus("synced");
          return;
        }

        const cloudCustomTopics = parseCustomTopicsArray(record.custom_topics);
        const cloudSession = parseActiveSession(record.active_session);

        if (cloudCustomTopics.length > 0) {
          setCustomTopics((prev) => mergeCustomTopics(prev, cloudCustomTopics));
        }

        const localUpdatedMs = matchesUser && localSnapshot
          ? Date.parse(localSnapshot.activeSession.updatedAt)
          : 0;
        const cloudUpdatedMs = Date.parse(record.updated_at);

        if (
          cloudSession &&
          !querySubject &&
          !dirtyRef.current &&
          (Number.isNaN(localUpdatedMs) || cloudUpdatedMs > localUpdatedMs)
        ) {
          skipNextPersistRef.current = true;
          setSelectedSubject(cloudSession.selectedSubject);
          setActiveTopic(cloudSession.activeTopic);
          setUserNotes(cloudSession.userNotes);
          setRunState(cloudSession.runState);
          setWhiteboardData(cloudSession.whiteboardData);
          setIsWhiteboardOpen(cloudSession.isWhiteboardOpen);
          setIsAiGeneratedBoard(cloudSession.isAiGeneratedBoard);
        }

        setSyncStatus("synced");
      } catch {
        if (!cancelled) {
          setSyncStatus("local-only");
        }
      }
    }

    void fetchCloudStudyData();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist every study state change immediately to localStorage (local-first)
  useEffect(() => {
    if (!hasHydrated || !studentProfile.userId) {
      return;
    }

    if (skipNextPersistRef.current) {
      skipNextPersistRef.current = false;
      const hydratedSnapshot: StoredHybridStudyState = {
        userId: studentProfile.userId,
        email: studentProfile.email,
        customTopics,
        activeSession: {
          selectedSubject,
          activeTopic,
          userNotes,
          runState,
          whiteboardData,
          isWhiteboardOpen,
          isAiGeneratedBoard,
          updatedAt: new Date().toISOString(),
        },
        dirty: dirtyRef.current,
      };
      markLocalDirty(hydratedSnapshot);
      return;
    }

    dirtyRef.current = true;
    const nextSnapshot: StoredHybridStudyState = {
      userId: studentProfile.userId,
      email: studentProfile.email,
      customTopics,
      activeSession: {
        selectedSubject,
        activeTopic,
        userNotes,
        runState,
        whiteboardData,
        isWhiteboardOpen,
        isAiGeneratedBoard,
        updatedAt: new Date().toISOString(),
      },
      dirty: true,
    };
    markLocalDirty(nextSnapshot);
    setSyncStatus((prev) => (prev === "local-only" ? "local-only" : "idle"));
  }, [
    hasHydrated,
    studentProfile.userId,
    studentProfile.email,
    customTopics,
    selectedSubject,
    activeTopic,
    userNotes,
    runState,
    whiteboardData,
    isWhiteboardOpen,
    isAiGeneratedBoard,
    markLocalDirty,
  ]);

  // Flush unsynced localStorage data on tab hide / close
  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "hidden" && dirtyRef.current) {
        void syncNow({ keepalive: true });
      }
    }

    function handlePageHide() {
      if (dirtyRef.current) {
        void syncNow({ keepalive: true });
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [hasHydrated, syncNow]);

  const registerCustomTopic = useCallback(
    (topic: ConceptCardData, notesText: string) => {
      setCustomTopics((prev) => {
        const filtered = prev.filter((item) => item.topic.id !== topic.id);
        return [
          {
            topic,
            userNotes: notesText,
            savedAt: new Date().toISOString(),
          },
          ...filtered,
        ].slice(0, 25);
      });
    },
    []
  );

  const logoutAndSync = useCallback(
    async (redirectTo = "/login") => {
      if (dirtyRef.current || latestSnapshotRef.current) {
        await syncNow({ keepalive: true });
      }
      try {
        window.localStorage.removeItem(STUDENT_SESSION_STORAGE_KEY);
        window.localStorage.removeItem(STUDENT_PROFILE_STORAGE_KEY);
        window.localStorage.removeItem(CUSTOM_TOPICS_STORAGE_KEY);
        window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
        window.localStorage.removeItem(HYBRID_STUDY_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      dirtyRef.current = false;
      router.push(redirectTo);
    },
    [router, syncNow]
  );

  return {
    studentProfile,
    selectedSubject,
    setSelectedSubject,
    activeTopic,
    setActiveTopic,
    userNotes,
    setUserNotes,
    runState,
    setRunState,
    whiteboardData,
    setWhiteboardData,
    isWhiteboardOpen,
    setIsWhiteboardOpen,
    isAiGeneratedBoard,
    setIsAiGeneratedBoard,
    customTopics,
    registerCustomTopic,
    syncStatus,
    lastSyncMessage,
    lastSyncedAt,
    syncNow,
    logoutAndSync,
  };
}
