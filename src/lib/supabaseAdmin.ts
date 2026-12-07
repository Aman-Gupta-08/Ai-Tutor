import { createAdminClient } from "@supabase/server/core";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Pool } from "pg";

export interface UserStudyDataRow {
  user_id: string;
  email: string | null;
  custom_topics: unknown[];
  active_session: Record<string, unknown>;
  updated_at: string;
}

export type EnsureStudyTableResult =
  | { ready: true }
  | {
      ready: false;
      reason: "TABLE_NOT_INITIALIZED" | "SUPABASE_NOT_CONFIGURED";
    };

const PRINTABLE_ASCII_REGEX = /^[\x21-\x7E]+$/;

const CREATE_STUDY_TABLE_SQL = `
create table if not exists public.user_study_data (
  user_id text primary key,
  email text,
  custom_topics jsonb default '[]'::jsonb,
  active_session jsonb default '{}'::jsonb,
  updated_at timestamptz default now()
);

alter table public.user_study_data enable row level security;

create index if not exists idx_user_study_data_updated_at
  on public.user_study_data (updated_at desc);

notify pgrst, 'reload schema';
`;

let cachedClient: SupabaseClient | null = null;
let cachedKeySignature = "";
let tableVerified = false;
let verifyInFlight: Promise<EnsureStudyTableResult> | null = null;

/**
 * Checks whether a Supabase / PostgREST error indicates the table is missing.
 */
export function isMissingTableError(
  error: { code?: string | null; message?: string | null } | null | undefined
): boolean {
  if (!error) {
    return false;
  }
  if (error.code === "42P01" || error.code === "PGRST205") {
    return true;
  }
  const msg = error.message?.toLowerCase() ?? "";
  return (
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
}

/**
 * Resets cached verification state if a runtime query unexpectedly reports a missing table.
 */
export function invalidateStudyTableCache(): void {
  tableVerified = false;
}

/**
 * Validates that `DATABASE_URL` is configured and not using the `[YOUR-PASSWORD]` placeholder.
 */
function getConfiguredDatabaseUrl(): string | null {
  const raw = process.env.DATABASE_URL?.trim() ?? "";
  if (
    !raw ||
    raw.includes("[YOUR-PASSWORD]") ||
    (!raw.startsWith("postgres://") && !raw.startsWith("postgresql://"))
  ) {
    return null;
  }
  try {
    new URL(raw);
    return raw;
  } catch {
    return null;
  }
}

/**
 * Returns a server-only Supabase admin client via `@supabase/server/core`.
 * Guards against missing or Dashboard-masked (`••••`) keys before creating the client
 * so server routes never throw ByteString HTTP header errors.
 */
export function getSupabaseAdmin():
  | { ok: true; client: SupabaseClient }
  | { ok: false; code: "SUPABASE_NOT_CONFIGURED"; message: string } {
  const supabaseUrl = process.env.SUPABASE_URL?.trim() ?? "";
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY?.trim() ?? "";

  if (!supabaseUrl || !supabaseSecretKey) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message:
        "Supabase sync is disabled because SUPABASE_URL or SUPABASE_SECRET_KEY is not configured on the server.",
    };
  }

  if (
    !PRINTABLE_ASCII_REGEX.test(supabaseUrl) ||
    !PRINTABLE_ASCII_REGEX.test(supabaseSecretKey) ||
    supabaseSecretKey.includes("•")
  ) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message:
        "SUPABASE_URL or SUPABASE_SECRET_KEY contains invalid or masked characters (e.g. ••••). Paste the unmasked key into .env.local.",
    };
  }

  try {
    const signature = `${supabaseUrl}::${supabaseSecretKey.slice(-8)}`;
    if (!cachedClient || cachedKeySignature !== signature) {
      cachedClient = createAdminClient();
      cachedKeySignature = signature;
      tableVerified = false;
    }

    return { ok: true, client: cachedClient };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Invalid Supabase server environment configuration.";
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message,
    };
  }
}

const initialAdmin = getSupabaseAdmin();
export const supabaseAdmin: SupabaseClient | null = initialAdmin.ok
  ? initialAdmin.client
  : null;

async function verifyOrCreateStudyTable(): Promise<EnsureStudyTableResult> {
  const admin = getSupabaseAdmin();
  if (!admin.ok) {
    return { ready: false, reason: "SUPABASE_NOT_CONFIGURED" };
  }

  try {
    const { error } = await admin.client
      .from("user_study_data")
      .select("user_id")
      .limit(1);

    if (!error) {
      tableVerified = true;
      return { ready: true };
    }

    if (!isMissingTableError(error)) {
      console.warn("[supabaseAdmin] Study table probe failed:", error.message);
      return { ready: false, reason: "TABLE_NOT_INITIALIZED" };
    }

    const databaseUrl = getConfiguredDatabaseUrl();
    if (!databaseUrl) {
      return { ready: false, reason: "TABLE_NOT_INITIALIZED" };
    }

    const pool = new Pool({
      connectionString: databaseUrl,
      ssl: { rejectUnauthorized: false },
      max: 1,
      connectionTimeoutMillis: 8000,
    });

    try {
      await pool.query(CREATE_STUDY_TABLE_SQL);
      tableVerified = true;
      return { ready: true };
    } catch (pgError) {
      console.warn(
        "[supabaseAdmin] Could not auto-create public.user_study_data via DATABASE_URL:",
        pgError instanceof Error ? pgError.message : String(pgError)
      );
      return { ready: false, reason: "TABLE_NOT_INITIALIZED" };
    } finally {
      await pool.end().catch(() => {});
    }
  } catch (error) {
    console.warn(
      "[supabaseAdmin] Unexpected table verification error:",
      error instanceof Error ? error.message : String(error)
    );
    return { ready: false, reason: "TABLE_NOT_INITIALIZED" };
  }
}

/**
 * Ensures `public.user_study_data` is ready before syncing.
 * Caches readiness in memory (`tableVerified`) once verified or auto-created,
 * and falls back gracefully without crashing if SQL schema setup is pending.
 */
export async function ensureStudyTableExists(): Promise<EnsureStudyTableResult> {
  if (tableVerified) {
    return { ready: true };
  }

  if (!verifyInFlight) {
    verifyInFlight = verifyOrCreateStudyTable().finally(() => {
      verifyInFlight = null;
    });
  }

  return verifyInFlight;
}
