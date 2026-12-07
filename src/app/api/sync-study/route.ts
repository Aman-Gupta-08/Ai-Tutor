import { jsonError } from "@/lib/apiHelpers";
import {
  ensureStudyTableExists,
  getSupabaseAdmin,
  invalidateStudyTableCache,
  isMissingTableError,
} from "@/lib/supabaseAdmin";

const LOCAL_ONLY_MESSAGE =
  "Saved locally; run schema SQL in Supabase to enable cloud sync.";

function localOnlyResponse(
  extraData: Record<string, unknown>,
  reason?: string
): Response {
  return Response.json(
    {
      ok: true,
      success: true,
      synced: false,
      localOnly: true,
      ...(reason ? { reason } : {}),
      message: LOCAL_ONLY_MESSAGE,
      ...extraData,
      data: extraData.record !== undefined ? extraData.record : null,
    },
    { status: 200 }
  );
}

export const maxDuration = 30;

const MAX_USER_ID_LENGTH = 128;
const MAX_EMAIL_LENGTH = 254;
const MAX_CUSTOM_TOPICS = 40;
const MAX_BEACON_PAYLOAD_BYTES = 250_000;

interface SyncStudyPayload {
  userId?: unknown;
  email?: unknown;
  customTopics?: unknown;
  activeSession?: unknown;
  updatedAt?: unknown;
}

function normalizeUserId(raw: unknown): string | null {
  if (typeof raw !== "string") {
    return null;
  }
  const cleaned = raw.trim();
  if (!cleaned || cleaned.length > MAX_USER_ID_LENGTH) {
    return null;
  }
  return cleaned;
}

function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== "string") {
    return null;
  }
  const cleaned = raw.trim().slice(0, MAX_EMAIL_LENGTH);
  return cleaned || null;
}

function normalizeCustomTopics(raw: unknown): unknown[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .filter((item) => Boolean(item && typeof item === "object" && !Array.isArray(item)))
    .slice(0, MAX_CUSTOM_TOPICS);
}

function normalizeActiveSession(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  return raw as Record<string, unknown>;
}

/**
 * Parses both standard fetch JSON and navigator.sendBeacon (text/plain or Blob) requests.
 */
async function parseSyncRequestBody(
  request: Request
): Promise<
  { ok: true; data: SyncStudyPayload } | { ok: false; response: Response }
> {
  try {
    const rawText = await request.text();
    if (!rawText || !rawText.trim()) {
      return {
        ok: false,
        response: jsonError(400, "EMPTY_BODY", "Sync payload cannot be empty."),
      };
    }
    if (rawText.length > MAX_BEACON_PAYLOAD_BYTES) {
      return {
        ok: false,
        response: jsonError(
          413,
          "PAYLOAD_TOO_LARGE",
          "Sync payload exceeds the 250KB size limit."
        ),
      };
    }

    const parsed: unknown = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        ok: false,
        response: jsonError(
          400,
          "INVALID_JSON_OBJECT",
          "Sync payload must be a JSON object."
        ),
      };
    }
    return { ok: true, data: parsed as SyncStudyPayload };
  } catch {
    return {
      ok: false,
      response: jsonError(400, "INVALID_JSON", "Sync payload must be valid JSON."),
    };
  }
}

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const userId = normalizeUserId(searchParams.get("userId"));

  if (!userId) {
    return jsonError(
      400,
      "MISSING_USER_ID",
      "A valid userId query parameter is required."
    );
  }

  const tableState = await ensureStudyTableExists();
  if (!tableState.ready) {
    return localOnlyResponse({ userId, record: null }, tableState.reason);
  }

  const admin = getSupabaseAdmin();
  if (!admin.ok) {
    return localOnlyResponse({ userId, record: null }, admin.code);
  }

  try {
    const { data, error } = await admin.client
      .from("user_study_data")
      .select("user_id, email, custom_topics, active_session, updated_at")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      if (isMissingTableError(error)) {
        invalidateStudyTableCache();
        return localOnlyResponse(
          { userId, record: null },
          "TABLE_NOT_INITIALIZED"
        );
      }
      console.error("[api/sync-study] GET error:", error);
      return jsonError(
        502,
        "SUPABASE_READ_FAILED",
        "Could not load synced study data right now."
      );
    }

    return Response.json(
      {
        ok: true,
        success: true,
        synced: true,
        localOnly: false,
        userId,
        data: data ?? null,
        record: data ?? null,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[api/sync-study] Unexpected GET error:", error);
    return jsonError(
      502,
      "SUPABASE_READ_FAILED",
      "Unexpected error reading synced study data."
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  const parsedBody = await parseSyncRequestBody(request);
  if (!parsedBody.ok) {
    return parsedBody.response;
  }

  const body = parsedBody.data;
  const userId = normalizeUserId(body.userId);
  if (!userId) {
    return jsonError(
      400,
      "MISSING_USER_ID",
      "Sync payload requires a valid userId string."
    );
  }

  const email = normalizeEmail(body.email);
  const customTopics = normalizeCustomTopics(body.customTopics);
  const activeSession = normalizeActiveSession(body.activeSession);
  const updatedAt =
    typeof body.updatedAt === "string" && !Number.isNaN(Date.parse(body.updatedAt))
      ? new Date(body.updatedAt).toISOString()
      : new Date().toISOString();

  const tableState = await ensureStudyTableExists();
  if (!tableState.ready) {
    return localOnlyResponse({ userId, updatedAt }, tableState.reason);
  }

  const admin = getSupabaseAdmin();
  if (!admin.ok) {
    return localOnlyResponse({ userId, updatedAt }, admin.code);
  }

  try {
    const { error } = await admin.client
      .from("user_study_data")
      .upsert(
        {
          user_id: userId,
          email,
          custom_topics: customTopics,
          active_session: activeSession,
          updated_at: updatedAt,
        },
        { onConflict: "user_id" }
      );

    if (error) {
      if (isMissingTableError(error)) {
        invalidateStudyTableCache();
        return localOnlyResponse(
          { userId, updatedAt },
          "TABLE_NOT_INITIALIZED"
        );
      }
      console.error("[api/sync-study] POST upsert error:", error);
      return jsonError(
        502,
        "SUPABASE_UPSERT_FAILED",
        "Could not save study data to Supabase."
      );
    }

    return Response.json(
      {
        ok: true,
        success: true,
        synced: true,
        localOnly: false,
        userId,
        updatedAt,
        data: {
          synced: true,
          localOnly: false,
          userId,
          updatedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[api/sync-study] Unexpected POST error:", error);
    return jsonError(
      502,
      "SUPABASE_UPSERT_FAILED",
      "Unexpected error syncing study data."
    );
  }
}
