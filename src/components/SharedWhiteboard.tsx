"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type {
  ConceptCardData,
  WhiteboardAction,
  WhiteboardAnchor,
  WhiteboardColor,
} from "@/lib/types";

type ToolMode = "pen" | "eraser";

interface InkStroke {
  mode: ToolMode;
  color: string;
  width: number;
  points: { x: number; y: number }[];
}

export interface SharedWhiteboardProps {
  activeTopic: ConceptCardData;
  tutorActions: readonly WhiteboardAction[];
  actionRevision: number;
}

const MARKER_SWATCHES = [
  { label: "Charcoal", color: "#2C1B14" },
  { label: "Cobalt Blue", color: "#2563EB" },
  { label: "Terracotta", color: "#D96B43" },
] as const;

const TUTOR_COLORS: Record<WhiteboardColor, string> = {
  blue: "#2563EB",
  red: "#D96B43",
  green: "#059669",
  charcoal: "#2C1B14",
};

function setupHiDpiCanvas(
  canvas: HTMLCanvasElement
): { ctx: CanvasRenderingContext2D; width: number; height: number } | null {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return null;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: rect.width, height: rect.height };
}

function drawInkStrokes(
  canvas: HTMLCanvasElement,
  strokes: readonly InkStroke[]
) {
  const setup = setupHiDpiCanvas(canvas);
  if (!setup) {
    return;
  }
  const { ctx, width, height } = setup;
  ctx.clearRect(0, 0, width, height);

  for (const stroke of strokes) {
    if (stroke.points.length === 0) {
      continue;
    }
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = stroke.width;

    if (stroke.mode === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      ctx.strokeStyle = stroke.color;
    }

    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
    if (stroke.points.length === 1) {
      ctx.lineTo(stroke.points[0].x + 0.1, stroke.points[0].y + 0.1);
    } else {
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawTutorBoard(
  canvas: HTMLCanvasElement,
  activeTopic: ConceptCardData,
  actions: readonly WhiteboardAction[],
  stepIdx: number,
  progress: number
) {
  const setup = setupHiDpiCanvas(canvas);
  if (!setup) {
    return;
  }
  const { ctx, width, height } = setup;
  ctx.clearRect(0, 0, width, height);

  const hasArray = Boolean(activeTopic.array && activeTopic.array.length > 0);
  const arr = activeTopic.array ?? [];

  // Array baseline reference on canvas when topic has an array
  const padX = Math.max(16, width * 0.06);
  const usableW = Math.max(180, width - padX * 2);
  const gap = 8;
  const cellSize = hasArray
    ? Math.max(26, Math.min(46, (usableW - gap * (arr.length - 1)) / arr.length))
    : 40;
  const rowWidth = hasArray ? arr.length * cellSize + (arr.length - 1) * gap : usableW;
  const startX = (width - rowWidth) / 2;
  const arrayY = Math.round(height * 0.44 - cellSize / 2);

  if (hasArray) {
    ctx.save();
    ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "#9A7F72";
    ctx.textAlign = "left";
    ctx.fillText(
      `Array (${arr.length}) · Target: ${activeTopic.target ?? ""}`,
      startX,
      arrayY - 22
    );

    arr.forEach((val, idx) => {
      const x = startX + idx * (cellSize + gap);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#EAD5C8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, arrayY, cellSize, cellSize, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#2C1B14";
      ctx.font = "700 13px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(val), x + cellSize / 2, arrayY + cellSize / 2);

      ctx.fillStyle = "#9A7F72";
      ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(String(idx), x + cellSize / 2, arrayY + cellSize + 13);
    });
    ctx.restore();
  } else {
    ctx.save();
    ctx.fillStyle = "#9A7F72";
    ctx.font = "600 12px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `${activeTopic.subject ?? "Study Notes"} · ${activeTopic.title}`,
      width / 2,
      26
    );
    ctx.restore();
  }

  // Respect clearTutorLayer markers
  const visible = actions.slice(0, Math.min(actions.length, stepIdx + 1));
  let lastClearIdx = -1;
  visible.forEach((act, idx) => {
    const active = idx < stepIdx || progress > 0;
    if (act.type === "clearTutorLayer" && active) {
      lastClearIdx = idx;
    }
  });

  const anchors: Record<
    WhiteboardAnchor,
    { x: number; y: number; align: CanvasTextAlign }
  > = {
    "top-left": { x: 20, y: 46, align: "left" },
    "top-center": { x: width / 2, y: 46, align: "center" },
    center: { x: width / 2, y: height * 0.5, align: "center" },
    "bottom-left": { x: 20, y: height - 28, align: "left" },
    "bottom-center": { x: width / 2, y: height - 28, align: "center" },
  };

  visible.forEach((action, idx) => {
    if (idx <= lastClearIdx || action.type === "clearTutorLayer") {
      return;
    }
    const isCurrent = idx === stepIdx;
    const rawP = isCurrent ? progress : 1;
    const eased = 1 - Math.pow(1 - Math.max(0, Math.min(1, rawP)), 3);
    if (eased <= 0) {
      return;
    }

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    switch (action.type) {
      case "highlightRange": {
        if (!hasArray) break;
        const x1 = startX + action.from * (cellSize + gap) - 4;
        const x2 = startX + action.to * (cellSize + gap) + cellSize + 4;
        const lineY = arrayY + cellSize + 28;
        ctx.strokeStyle = TUTOR_COLORS.green;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(x1, lineY);
        ctx.lineTo(x1 + (x2 - x1) * eased, lineY);
        ctx.stroke();
        break;
      }
      case "crossOutRange": {
        if (!hasArray) break;
        ctx.strokeStyle = TUTOR_COLORS.red;
        ctx.lineWidth = 3;
        const count = action.to - action.from + 1;
        const limit = Math.ceil(count * eased);
        for (let k = 0; k < limit; k++) {
          const x = startX + (action.from + k) * (cellSize + gap);
          ctx.beginPath();
          ctx.moveTo(x + 4, arrayY + 4);
          ctx.lineTo(x + cellSize - 4, arrayY + cellSize - 4);
          ctx.stroke();
        }
        break;
      }
      case "pointToIndex": {
        if (!hasArray) break;
        const cx = startX + action.index * (cellSize + gap) + cellSize / 2;
        const topY = arrayY - 34;
        const tipY = arrayY - 8;
        ctx.strokeStyle = TUTOR_COLORS.blue;
        ctx.fillStyle = TUTOR_COLORS.blue;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, topY);
        ctx.lineTo(cx, topY + (tipY - topY) * eased);
        ctx.stroke();
        if (eased > 0.7 && action.label) {
          ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.textAlign = "center";
          ctx.fillText(action.label, cx, topY - 8);
        }
        break;
      }
      case "circleIndex": {
        if (!hasArray) break;
        const cx = startX + action.index * (cellSize + gap) + cellSize / 2;
        const cy = arrayY + cellSize / 2;
        ctx.strokeStyle = TUTOR_COLORS[action.color];
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(
          cx,
          cy,
          cellSize * 0.62,
          cellSize * 0.58,
          -0.08,
          0,
          Math.PI * 2 * eased
        );
        ctx.stroke();
        break;
      }
      case "writeEquation":
      case "writeNote": {
        const anchor = anchors[action.anchor];
        const color =
          action.type === "writeNote"
            ? TUTOR_COLORS[action.color]
            : TUTOR_COLORS.blue;
        const shownChars = Math.max(1, Math.floor(action.text.length * eased));
        const text = action.text.slice(0, shownChars);
        ctx.fillStyle = color;
        ctx.font =
          action.type === "writeEquation"
            ? "700 15px ui-monospace, SFMono-Regular, Menlo, monospace"
            : "600 13px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = anchor.align;
        ctx.textBaseline = "middle";
        ctx.fillText(text, anchor.x, anchor.y, width - 32);
        break;
      }
    }

    ctx.restore();
  });
}

export function SharedWhiteboard({
  activeTopic,
  tutorActions,
  actionRevision,
}: SharedWhiteboardProps) {
  const tutorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [tool, setTool] = useState<ToolMode>("pen");
  const [markerColor, setMarkerColor] = useState<string>(
    MARKER_SWATCHES[0].color
  );
  const [strokes, setStrokes] = useState<InkStroke[]>([]);
  const [redoStack, setRedoStack] = useState<InkStroke[]>([]);
  const [isDrawingInk, setIsDrawingInk] = useState(false);
  const [isSketchingTutor, setIsSketchingTutor] = useState(false);

  const activeStrokeRef = useRef<InkStroke | null>(null);
  const animRef = useRef<number | null>(null);
  const stepIdxRef = useRef(0);
  const progressRef = useRef(1);

  const redrawInk = useCallback(
    (nextStrokes: readonly InkStroke[]) => {
      const canvas = inkCanvasRef.current;
      if (canvas) {
        drawInkStrokes(canvas, nextStrokes);
      }
    },
    []
  );

  const playTutorSequence = useCallback(() => {
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }

    const canvas = tutorCanvasRef.current;
    if (!canvas) {
      return;
    }

    if (tutorActions.length === 0) {
      stepIdxRef.current = 0;
      progressRef.current = 1;
      setIsSketchingTutor(false);
      drawTutorBoard(canvas, activeTopic, [], 0, 1);
      return;
    }

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      stepIdxRef.current = tutorActions.length - 1;
      progressRef.current = 1;
      setIsSketchingTutor(false);
      drawTutorBoard(canvas, activeTopic, tutorActions, tutorActions.length - 1, 1);
      return;
    }

    stepIdxRef.current = 0;
    progressRef.current = 0;
    setIsSketchingTutor(true);

    let stepStart: number | null = null;
    const animate = (timestamp: number) => {
      if (stepStart === null) {
        stepStart = timestamp;
      }
      const action = tutorActions[stepIdxRef.current];
      const duration =
        action?.type === "writeEquation" || action?.type === "writeNote"
          ? Math.min(2200, Math.max(700, action.text.length * 45))
          : action?.type === "clearTutorLayer"
            ? 120
            : 550;

      const progress = Math.min(1, (timestamp - stepStart) / duration);
      progressRef.current = progress;
      drawTutorBoard(
        canvas,
        activeTopic,
        tutorActions,
        stepIdxRef.current,
        progress
      );

      if (progress >= 1) {
        if (stepIdxRef.current < tutorActions.length - 1) {
          stepIdxRef.current += 1;
          stepStart = timestamp;
          animRef.current = requestAnimationFrame(animate);
          return;
        }
        setIsSketchingTutor(false);
        animRef.current = null;
        return;
      }

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
  }, [activeTopic, tutorActions]);

  // Reset user ink on topic switch
  useEffect(() => {
    setStrokes([]);
    setRedoStack([]);
  }, [activeTopic.id]);

  // Animate tutor whiteboard ink whenever tutorActions revision updates
  useEffect(() => {
    playTutorSequence();
    return () => {
      if (animRef.current !== null) {
        cancelAnimationFrame(animRef.current);
      }
    };
  }, [actionRevision, playTutorSequence]);

  // Redraw ink strokes + resize observer
  useEffect(() => {
    redrawInk(strokes);
  }, [strokes, redrawInk]);

  useEffect(() => {
    const canvas = tutorCanvasRef.current;
    if (!canvas) {
      return;
    }
    const observer = new ResizeObserver(() => {
      if (tutorCanvasRef.current) {
        drawTutorBoard(
          tutorCanvasRef.current,
          activeTopic,
          tutorActions,
          Math.max(0, tutorActions.length - 1),
          1
        );
      }
      if (inkCanvasRef.current) {
        drawInkStrokes(inkCanvasRef.current, strokes);
      }
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [activeTopic, tutorActions, strokes]);

  function getPoint(e: PointerEvent<HTMLCanvasElement>) {
    const canvas = inkCanvasRef.current;
    if (!canvas) {
      return null;
    }
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
      y: Math.max(0, Math.min(rect.height, e.clientY - rect.top)),
    };
  }

  function handlePointerDown(e: PointerEvent<HTMLCanvasElement>) {
    const point = getPoint(e);
    if (!point) {
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    const nextStroke: InkStroke = {
      mode: tool,
      color: markerColor,
      width: tool === "eraser" ? 16 : 3,
      points: [point],
    };
    activeStrokeRef.current = nextStroke;
    setIsDrawingInk(true);
    setRedoStack([]);
    redrawInk([...strokes, nextStroke]);
  }

  function handlePointerMove(e: PointerEvent<HTMLCanvasElement>) {
    if (!isDrawingInk || !activeStrokeRef.current) {
      return;
    }
    const point = getPoint(e);
    if (!point) {
      return;
    }
    activeStrokeRef.current = {
      ...activeStrokeRef.current,
      points: [...activeStrokeRef.current.points, point],
    };
    redrawInk([...strokes, activeStrokeRef.current]);
  }

  function finishStroke() {
    if (!isDrawingInk || !activeStrokeRef.current) {
      return;
    }
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    setIsDrawingInk(false);
    setStrokes((prev) => [...prev, finished]);
  }

  function handleUndo() {
    const last = strokes.at(-1);
    if (!last) return;
    setStrokes((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, last]);
  }

  function handleRedo() {
    const restored = redoStack.at(-1);
    if (!restored) return;
    setRedoStack((prev) => prev.slice(0, -1));
    setStrokes((prev) => [...prev, restored]);
  }

  function handleClearInk() {
    if (strokes.length === 0) return;
    setRedoStack(strokes);
    setStrokes([]);
  }

  return (
    <div className="space-y-2.5">
      {/* Warm Pastel Whiteboard Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EAD5C8] bg-[#FDF2EC] px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-label="Use marker"
            aria-pressed={tool === "pen"}
            onClick={() => setTool("pen")}
            className={`min-h-10 cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
              tool === "pen"
                ? "bg-[#2C1B14] text-white shadow-2xs"
                : "border border-[#EAD5C8] bg-white text-[#5B4236] hover:bg-[#FFF5F0]"
            }`}
          >
            ✏️ Marker
          </button>
          <button
            type="button"
            aria-label="Use eraser"
            aria-pressed={tool === "eraser"}
            onClick={() => setTool("eraser")}
            className={`min-h-10 cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
              tool === "eraser"
                ? "bg-[#2C1B14] text-white shadow-2xs"
                : "border border-[#EAD5C8] bg-white text-[#5B4236] hover:bg-[#FFF5F0]"
            }`}
          >
            🧽 Eraser
          </button>

          <div className="mx-1 flex items-center gap-1.5">
            {MARKER_SWATCHES.map((swatch) => {
              const selected = tool === "pen" && markerColor === swatch.color;
              return (
                <button
                  key={swatch.color}
                  type="button"
                  aria-label={`Select ${swatch.label} marker`}
                  aria-pressed={selected}
                  onClick={() => {
                    setMarkerColor(swatch.color);
                    setTool("pen");
                  }}
                  style={{ backgroundColor: swatch.color }}
                  className={`h-7 w-7 cursor-pointer rounded-full border-2 transition ${
                    selected
                      ? "scale-110 border-[#D96B43] ring-2 ring-[#D96B43]/35"
                      : "border-white shadow-2xs hover:scale-105"
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={strokes.length === 0}
            className="min-h-10 cursor-pointer rounded-lg border border-[#EAD5C8] bg-white px-2.5 py-1 text-xs font-semibold text-[#2C1B14] hover:bg-[#FFF5F0] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="min-h-10 cursor-pointer rounded-lg border border-[#EAD5C8] bg-white px-2.5 py-1 text-xs font-semibold text-[#2C1B14] hover:bg-[#FFF5F0] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Redo
          </button>
          <button
            type="button"
            onClick={handleClearInk}
            disabled={strokes.length === 0}
            className="min-h-10 cursor-pointer rounded-lg border border-[#EAD5C8] bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear
          </button>
          {tutorActions.length > 0 && (
            <button
              type="button"
              onClick={playTutorSequence}
              className="min-h-10 cursor-pointer rounded-lg border border-[#D96B43] bg-[#FFF5F0] px-2.5 py-1 text-xs font-bold text-[#C85B32] hover:bg-[#F9E6DC]"
            >
              ↻ Replay Tutor Ink
            </button>
          )}
        </div>
      </div>

      {/* Dual-Layer Interactive Whiteboard Canvas */}
      <div className="relative h-64 w-full overflow-hidden rounded-xl border border-[#EAD5C8] bg-[#FFF5F0] bg-[radial-gradient(#E2C6B5_1px,transparent_1px)] [background-size:18px_18px] sm:h-72">
        <canvas
          ref={tutorCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
        <canvas
          ref={inkCanvasRef}
          aria-label="Shared interactive whiteboard. Draw with a marker or erase your strokes."
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="absolute inset-0 h-full w-full cursor-crosshair touch-none select-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#6E5347]">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              isSketchingTutor ? "animate-ping bg-[#2563EB]" : "bg-[#2563EB]"
            }`}
          />
          {isSketchingTutor
            ? "Brainy Tutor is sketching step cues..."
            : "Tutor draws in cobalt blue · Your ink stays editable"}
        </span>
        <span>Draw steps directly with mouse, pen, or touch</span>
      </div>
    </div>
  );
}
