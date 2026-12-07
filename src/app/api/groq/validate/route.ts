import {
  callGroqChatCompletion,
  handleGroqRouteError,
  jsonError,
  jsonSuccess,
  requireGroqClient,
} from "@/lib/apiHelpers";

export const maxDuration = 30;
const VALIDATE_TIMEOUT_MS = 10000;

export async function POST(request: Request): Promise<Response> {
  const groq = requireGroqClient(
    "GROQ_NOT_CONFIGURED",
    "No GroqCloud API key is configured on the server and no personal key was supplied.",
    request
  );
  if (!groq.ok) {
    return Response.json(
      {
        success: false,
        data: { ok: false, configured: false },
        error: {
          code: "GROQ_NOT_CONFIGURED",
          message:
            "No GroqCloud API key is configured on the server yet. Paste your personal gsk_ key above or add GROQ_API_KEY on the server.",
        },
      },
      { status: 200 }
    );
  }

  try {
    await callGroqChatCompletion({
      apiKey: groq.apiKey,
      model: groq.model,
      systemInstruction: "You are a connectivity check. Reply concisely with OK.",
      userPrompt: "Reply with OK.",
      expectJson: false,
      temperature: 0,
      maxTokens: 512,
      reasoningEffort: "low",
      timeoutMs: VALIDATE_TIMEOUT_MS,
    });

    return jsonSuccess({
      ok: true,
      mode: groq.credentialMode,
      model: groq.model,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
      return jsonError(
        504,
        "GROQ_VALIDATE_TIMEOUT",
        "GroqCloud verification timed out after 10s. Please try again."
      );
    }

    return handleGroqRouteError(error, {
      routeLabel: "api/groq/validate",
      rateLimitCode: "GROQ_RATE_LIMITED",
      rateLimitMessage:
        "GroqCloud rate limit reached while verifying this key. Wait a moment and try again.",
      fallbackCode: "GROQ_VALIDATION_FAILED",
      fallbackMessage:
        "Could not validate this GroqCloud API key. Check that the gsk_ key is active.",
    });
  }
}
