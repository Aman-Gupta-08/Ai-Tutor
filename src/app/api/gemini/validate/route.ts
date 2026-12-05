import {
  handleGeminiRouteError,
  jsonSuccess,
  requireGeminiClient,
} from "@/lib/apiHelpers";

export const maxDuration = 30;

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
      contents: "Reply with the single word OK.",
      config: {
        maxOutputTokens: 8,
        temperature: 0,
      },
    });

    return jsonSuccess({
      ok: true,
      mode: gemini.credentialMode,
      model: gemini.model,
    });
  } catch (error) {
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
