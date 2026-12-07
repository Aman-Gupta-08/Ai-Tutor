"use client";

import { useEffect, useState } from "react";
import {
  clearStoredGroqKey,
  getStoredGroqKey,
  setStoredGroqKey,
} from "@/lib/clientKeyStorage";

export interface GeminiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onKeyStatusChange?: (status: {
    hasPersonalKey: boolean;
    verified: boolean;
  }) => void;
}

interface ValidateApiResponse {
  success: boolean;
  data?: { ok: boolean; mode: "personal" | "server"; model: string };
  error?: { message?: string };
}

export function GeminiKeyModal({
  isOpen,
  onClose,
  onKeyStatusChange,
}: GeminiKeyModalProps) {
  const [personalKey, setPersonalKey] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<"ok" | "error" | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setPersonalKey(getStoredGroqKey());
    setStatusMessage(null);
    setStatusKind(null);
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  async function validateConnection(overrideKey?: string) {
    setIsChecking(true);
    setStatusMessage(null);
    setStatusKind(null);

    const trimmed = (overrideKey ?? "").trim();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (trimmed) {
      headers["x-groq-api-key"] = trimmed;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch("/api/groq/validate", {
        method: "POST",
        headers,
        body: "{}",
        signal: controller.signal,
      });
      const payload = (await response.json()) as ValidateApiResponse;
      if (!response.ok || !payload.success || !payload.data?.ok) {
        setStatusKind("error");
        setStatusMessage(
          payload.error?.message || "Could not verify GroqCloud connection."
        );
        onKeyStatusChange?.({
          hasPersonalKey: Boolean(trimmed),
          verified: false,
        });
        return;
      }

      if (trimmed) {
        setStoredGroqKey(trimmed);
      }
      setStatusKind("ok");
      setStatusMessage(
        payload.data.mode === "personal"
          ? `Connected with your session key (${payload.data.model}).`
          : `Connected with server GroqCloud (${payload.data.model}).`
      );
      onKeyStatusChange?.({
        hasPersonalKey: Boolean(trimmed),
        verified: true,
      });
    } catch (err) {
      setStatusKind("error");
      setStatusMessage(
        err instanceof Error && err.name === "AbortError"
          ? "Verification timed out after 12 seconds. Check network or try again."
          : "Network error checking /api/groq/validate."
      );
    } finally {
      clearTimeout(timeoutId);
      setIsChecking(false);
    }
  }

  function handleClearPersonalKey() {
    clearStoredGroqKey();
    setPersonalKey("");
    setStatusKind("ok");
    setStatusMessage("Personal key cleared. Requests will use server GroqCloud.");
    onKeyStatusChange?.({ hasPersonalKey: false, verified: true });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gemini-key-modal-title"
      onClick={() => !isChecking && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#133A2C]/45 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[#D7E8E0] bg-white p-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#D7E8E0] pb-3">
          <div>
            <h2
              id="gemini-key-modal-title"
              className="text-base font-extrabold text-[#14241E]"
            >
              GroqCloud Connection &amp; Key
            </h2>
            <p className="mt-0.5 text-xs text-[#4B6158]">
              Use the default server GroqCloud key or supply your own
              session-only API key.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-[#4B6158] hover:bg-[#EDF6F2]"
          >
            Close
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="personal-gemini-key-input"
              className="block text-xs font-bold text-[#14241E]"
            >
              Personal GroqCloud API Key (optional, session-only)
            </label>
            <input
              id="personal-gemini-key-input"
              type="password"
              value={personalKey}
              onChange={(e) => setPersonalKey(e.target.value)}
              placeholder="gsk_... (kept in sessionStorage only)"
              className="mt-1 min-h-12 w-full rounded-xl border border-[#D7E8E0] bg-[#F3F9F6] px-3 py-2 font-mono text-base text-[#14241E] focus:border-[#247A57] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#247A57]/20 sm:text-xs"
            />
          </div>

          {statusMessage && (
            <div
              role="status"
              className={`rounded-xl border px-3 py-2 text-xs ${
                statusKind === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-rose-200 bg-rose-50 text-rose-900"
              }`}
            >
              {statusMessage}
            </div>
          )}

          <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:flex-wrap sm:justify-between">
            <button
              type="button"
              disabled={isChecking}
              onClick={handleClearPersonalKey}
              className="min-h-11 cursor-pointer rounded-xl border border-[#EAD5C8] bg-white px-3 py-2 text-xs font-semibold text-[#5B4236] hover:bg-[#FDF2EC] disabled:opacity-50"
            >
              Use Default Server
            </button>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                disabled={isChecking}
                onClick={() => void validateConnection("")}
                className="min-h-11 cursor-pointer rounded-xl border border-[#EAD5C8] bg-[#FDF2EC] px-3 py-2 text-xs font-semibold text-[#2C1B14] hover:bg-[#F9E6DC] disabled:opacity-50"
              >
                Test Default
              </button>
              <button
                type="button"
                disabled={isChecking || !personalKey.trim()}
                onClick={() => void validateConnection(personalKey)}
                className="min-h-11 cursor-pointer rounded-xl bg-[#133A2C] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E5641] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isChecking ? "Checking..." : "Save & Verify Key"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
