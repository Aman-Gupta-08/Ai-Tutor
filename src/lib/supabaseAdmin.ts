import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface UserStudyDataRow {
  user_id: string;
  email: string | null;
  custom_topics: unknown[];
  active_session: Record<string, unknown>;
  updated_at: string;
}

let cachedClient: SupabaseClient | null = null;
let cachedKeySignature = "";

/**
 * Returns a server-only Supabase admin client configured via SUPABASE_URL
 * and SUPABASE_SECRET_KEY. Never import or expose this helper on the client.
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

  const signature = `${supabaseUrl}::${supabaseSecretKey.slice(-8)}`;
  if (!cachedClient || cachedKeySignature !== signature) {
    cachedClient = createClient(supabaseUrl, supabaseSecretKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
    cachedKeySignature = signature;
  }

  return { ok: true, client: cachedClient };
}
