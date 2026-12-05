import type {
  ConceptCardData,
  GeminiTutorResponse,
  RunState,
  WhiteboardAction,
  WhiteboardAnchor,
  WhiteboardColor,
} from "@/lib/types";

const VALID_ANCHORS: readonly WhiteboardAnchor[] = [
  "top-left",
  "top-center",
  "center",
  "bottom-left",
  "bottom-center",
];

const VALID_COLORS: readonly WhiteboardColor[] = [
  "blue",
  "red",
  "green",
  "charcoal",
];

function isValidIndex(value: unknown, maxLen: number): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < maxLen
  );
}

/**
 * Validates and normalizes untrusted AI whiteboard action suggestions.
 */
export function parseBoardActions(
  rawActions: unknown,
  activeTopic: ConceptCardData
): WhiteboardAction[] {
  if (!Array.isArray(rawActions)) {
    return [];
  }

  const maxArrayLen = activeTopic.array?.length ?? 0;
  const sanitized: WhiteboardAction[] = [];

  for (const item of rawActions) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      continue;
    }
    const candidate = item as Record<string, unknown>;
    switch (candidate.type) {
      case "clearTutorLayer":
        sanitized.push({ type: "clearTutorLayer" });
        break;
      case "highlightRange":
      case "crossOutRange": {
        const from = Number(candidate.from);
        const to = Number(candidate.to);
        if (
          maxArrayLen > 0 &&
          isValidIndex(from, maxArrayLen) &&
          isValidIndex(to, maxArrayLen) &&
          from <= to
        ) {
          sanitized.push({ type: candidate.type, from, to });
        }
        break;
      }
      case "pointToIndex": {
        const index = Number(candidate.index);
        if (maxArrayLen > 0 && isValidIndex(index, maxArrayLen)) {
          const label =
            typeof candidate.label === "string" && candidate.label.trim()
              ? candidate.label.trim().slice(0, 16)
              : undefined;
          sanitized.push({ type: "pointToIndex", index, label });
        }
        break;
      }
      case "circleIndex": {
        const index = Number(candidate.index);
        const color = VALID_COLORS.includes(candidate.color as WhiteboardColor)
          ? (candidate.color as WhiteboardColor)
          : "blue";
        if (maxArrayLen > 0 && isValidIndex(index, maxArrayLen)) {
          sanitized.push({ type: "circleIndex", index, color });
        }
        break;
      }
      case "writeEquation": {
        const text =
          typeof candidate.text === "string" ? candidate.text.trim() : "";
        const anchor = VALID_ANCHORS.includes(
          candidate.anchor as WhiteboardAnchor
        )
          ? (candidate.anchor as WhiteboardAnchor)
          : "top-center";
        if (text) {
          sanitized.push({
            type: "writeEquation",
            text: text.slice(0, 80),
            anchor,
          });
        }
        break;
      }
      case "writeNote": {
        const text =
          typeof candidate.text === "string" ? candidate.text.trim() : "";
        const anchor = VALID_ANCHORS.includes(
          candidate.anchor as WhiteboardAnchor
        )
          ? (candidate.anchor as WhiteboardAnchor)
          : "bottom-left";
        const color = VALID_COLORS.includes(candidate.color as WhiteboardColor)
          ? (candidate.color as WhiteboardColor)
          : "blue";
        if (text) {
          sanitized.push({
            type: "writeNote",
            text: text.slice(0, 96),
            anchor,
            color,
          });
        }
        break;
      }
    }
  }

  return sanitized.slice(0, 6);
}

/**
 * Produces spoiler-safe shared whiteboard drawing actions for a completed or in-progress turn.
 * Application code overrides LLM board drawings if spoiler guards would be violated.
 */
export function buildSafeBoardActionsForTurn(
  nextState: RunState,
  activeTopic: ConceptCardData,
  aiResponse?: GeminiTutorResponse
): WhiteboardAction[] {
  const latestTutor = nextState.messages.at(-1);
  const badge = latestTutor?.actionBadge ?? "";
  const isArrayTopic = Boolean(activeTopic.array && activeTopic.array.length > 0);

  if (badge === "Redirect") {
    return [
      { type: "clearTutorLayer" },
      {
        type: "writeNote",
        text: `Stay focused on: ${activeTopic.title}`,
        anchor: "top-center",
        color: "red",
      },
    ];
  }

  if (nextState.isCompleted) {
    if (isArrayTopic && activeTopic.referenceIterations?.length) {
      const lastIter =
        activeTopic.referenceIterations[
          activeTopic.referenceIterations.length - 1
        ];
      return [
        { type: "clearTutorLayer" },
        {
          type: "highlightRange",
          from: lastIter.low,
          to: lastIter.high,
        },
        { type: "circleIndex", index: lastIter.mid, color: "green" },
        {
          type: "writeEquation",
          text: `mid = ${lastIter.mid} -> value ${lastIter.value}`,
          anchor: "bottom-center",
        },
      ];
    }

    const firstStep = activeTopic.visualSteps?.[0];
    if (firstStep?.highlights.after || firstStep?.highlights.products) {
      return [
        { type: "clearTutorLayer" },
        {
          type: "writeEquation",
          text:
            firstStep.highlights.after ??
            firstStep.highlights.products ??
            activeTopic.title,
          anchor: "center",
        },
        {
          type: "writeNote",
          text: `${nextState.summary?.label ?? "Complete"} · Review unlocked playback`,
          anchor: "bottom-center",
          color: "green",
        },
      ];
    }
  }

  // While run is in progress, allow safe setup/hint board cues (strip target spoilers)
  if (aiResponse?.board_actions && aiResponse.board_actions.length > 0) {
    const filtered = aiResponse.board_actions.filter((action) => {
      if (
        activeTopic.finalIndex !== undefined &&
        action.type === "circleIndex" &&
        action.index === activeTopic.finalIndex
      ) {
        return false;
      }
      return true;
    });
    if (filtered.length > 0) {
      return [{ type: "clearTutorLayer" }, ...filtered];
    }
  }

  // Helpful non-spoiler fallback ink for Hint 1 / Hint 2 / Clarification
  if (badge.startsWith("Hint")) {
    const actions: WhiteboardAction[] = [{ type: "clearTutorLayer" }];
    if (activeTopic.formula) {
      actions.push({
        type: "writeEquation",
        text: activeTopic.formula,
        anchor: "top-center",
      });
    }
    if (isArrayTopic && activeTopic.array) {
      if (nextState.hintCount <= 1) {
        actions.push({
          type: "highlightRange",
          from: 0,
          to: activeTopic.array.length - 1,
        });
        actions.push({
          type: "writeNote",
          text: "Hint 1: Set low = 0, high = n - 1, compute mid",
          anchor: "bottom-center",
          color: "blue",
        });
      } else {
        actions.push({
          type: "crossOutRange",
          from: 0,
          to: Math.floor((activeTopic.array.length - 1) / 2),
        });
        actions.push({
          type: "writeNote",
          text: "Hint 2: Compare target to array[mid] and halve range",
          anchor: "bottom-center",
          color: "blue",
        });
      }
    } else {
      const targetCp =
        activeTopic.checkpoints[
          Math.min(nextState.hintCount - 1, activeTopic.checkpoints.length - 1)
        ];
      if (targetCp) {
        actions.push({
          type: "writeNote",
          text: `Focus on: ${targetCp.title}`,
          anchor: "bottom-center",
          color: "blue",
        });
      }
    }
    return actions;
  }

  return [];
}
