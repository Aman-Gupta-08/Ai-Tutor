"use client";

import { useEffect, useState } from "react";
import {
  clearStoredGeminiKey,
  getStoredGeminiKey,
  setStoredGeminiKey,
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
    setPersonalKey(getStoredGeminiKey());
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
      headers["x-gemini-api-key"] = trimmed;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch("/api/gemini/validate", {
        method: "POST",
        headers,
        body: "{}",
        signal: controller.signal,
      });
      const payload = (await response.json()) as ValidateApiResponse;
      if (!response.ok || !payload.success || !payload.data?.ok) {
        setStatusKind("error");
        setStatusMessage(
          payload.error?.message || "Could not verify Gemini connection."
        );
        onKeyStatusChange?.({
          hasPersonalKey: Boolean(trimmed),
          verified: false,
        });
        return;
      }

      if (trimmed) {
        setStoredGeminiKey(trimmed);
      }
      setStatusKind("ok");
      setStatusMessage(
        payload.data.mode === "personal"
          ? `Connected with your session key (${payload.data.model}).`
          : `Connected with server Gemini (${payload.data.model}).`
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
          : "Network error checking /api/gemini/validate."
      );
    } finally {
      clearTimeout(timeoutId);
      setIsChecking(false);
    }
  }

  function handleClearPersonalKey() {
    clearStoredGeminiKey();
    setPersonalKey("");
    setStatusKind("ok");
    setStatusMessage("Personal key cleared. Requests will use server Gemini.");
    onKeyStatusChange?.({ hasPersonalKey: false, verified: true });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gemini-key-modal-title"
      onClick={() => !isChecking && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C1B14]/45 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[#EAD5C8] bg-white p-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#F3E2D8] pb-3">
          <div>
            <h2
              id="gemini-key-modal-title"
              className="text-base font-extrabold text-[#2C1B14]"
            >
              Gemini Connection &amp; Key
            </h2>
            <p className="mt-0.5 text-xs text-[#6E5347]">
              Use the default server Gemini configuration or supply your own
              session-only API key.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-[#6E5347] hover:bg-[#FDF2EC]"
          >
            Close
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="personal-gemini-key-input"
              className="block text-xs font-bold text-[#2C1B14]"
            >
              Personal Gemini API Key (optional, session-only)
            </label>
            <input
              id="personal-gemini-key-input"
              type="password"
              value={personalKey}
              onChange={(e) => setPersonalKey(e.target.value)}
              placeholder="AIza... (kept in sessionStorage only)"
              className="mt-1 min-h-12 w-full rounded-xl border border-[#EAD5C8] bg-[#FFF5F0] px-3 py-2 font-mono text-base text-[#2C1B14] focus:border-[#D96B43] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20 sm:text-xs"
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
                className="min-h-11 cursor-pointer rounded-xl bg-[#D96B43] px-4 py-2 text-xs font-bold text-white hover:bg-[#C85B32] disabled:cursor-not-allowed disabled:opacity-50"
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
