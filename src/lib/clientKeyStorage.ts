const SESSION_KEY_STORAGE = "studycrew_gemini_api_key";

export function getStoredGeminiKey(): string {
  if (typeof window === "undefined") {
    return "";
  }
  try {
    return window.sessionStorage.getItem(SESSION_KEY_STORAGE)?.trim() ?? "";
  } catch {
    return "";
  }
}

export function setStoredGeminiKey(apiKey: string): void {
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

export function clearStoredGeminiKey(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.sessionStorage.removeItem(SESSION_KEY_STORAGE);
  } catch {
    // Ignore storage failures
  }
}

export function buildGeminiRequestHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const personalKey = getStoredGeminiKey();
  if (personalKey) {
    headers["x-gemini-api-key"] = personalKey;
  }
  return headers;
}
