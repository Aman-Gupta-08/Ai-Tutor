import {
  handleGeminiRouteError,
  jsonError,
  jsonSuccess,
  requireGeminiClient,
} from "@/lib/apiHelpers";

export const maxDuration = 30;
const VALIDATE_TIMEOUT_MS = 10000;

export async function POST(request: Request): Promise<Response> {
  const gemini = requireGeminiClient(
    "GEMINI_NOT_CONFIGURED",
    "No Gemini API key is configured on the server and no personal key was supplied.",
    request
  );
  if (!gemini.ok) {
    return gemini.response;
  }

  try {
    await gemini.ai.models.generateContent({
      model: gemini.model,
      contents: "Reply with OK.",
      config: {
        maxOutputTokens: 64,
        temperature: 0,
        abortSignal: AbortSignal.timeout(VALIDATE_TIMEOUT_MS),
      },
    });

    return jsonSuccess({
      ok: true,
      mode: gemini.credentialMode,
      model: gemini.model,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
      return jsonError(
        504,
        "GEMINI_VALIDATE_TIMEOUT",
        "Gemini verification timed out after 10s. Please try again."
      );
    }

    return handleGeminiRouteError(error, {
      routeLabel: "api/gemini/validate",
      rateLimitCode: "GEMINI_RATE_LIMITED",
      rateLimitMessage:
        "Gemini rate limit reached while verifying this key. Wait a moment and try again.",
      fallbackCode: "GEMINI_VALIDATION_FAILED",
      fallbackMessage:
        "Could not validate this Gemini API key. Check that the key is active and enabled for the Gemini API.",
    });
  }
}
