const SESSION_KEY_STORAGE = "studyforge_groq_api_key";

export function getStoredGroqKey(): string {
  if (typeof window === "undefined") {
    return "";
  }
  try {
    return window.sessionStorage.getItem(SESSION_KEY_STORAGE)?.trim() ?? "";
  } catch {
    return "";
  }
}

export function setStoredGroqKey(apiKey: string): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    const cleaned = apiKey.trim();
    if (cleaned) {
      window.sessionStorage.setItem(SESSION_KEY_STORAGE, cleaned);
    } else {
      window.sessionStorage.removeItem(SESSION_KEY_STORAGE);
    }
  } catch {
    // Ignore sessionStorage restrictions in private browsing modes
  }
}

export function clearStoredGroqKey(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.sessionStorage.removeItem(SESSION_KEY_STORAGE);
  } catch {
    // Ignore storage failures
  }
}

export function buildGroqRequestHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const personalKey = getStoredGroqKey();
  if (personalKey) {
    headers["x-groq-api-key"] = personalKey;
  }
  return headers;
}

// Backward-compatible exports for existing internal components
export const getStoredGeminiKey = getStoredGroqKey;
export const setStoredGeminiKey = setStoredGroqKey;
export const clearStoredGeminiKey = clearStoredGroqKey;
export const buildGeminiRequestHeaders = buildGroqRequestHeaders;
