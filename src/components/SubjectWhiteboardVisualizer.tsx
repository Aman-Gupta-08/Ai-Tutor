"use client";

import type {
  ConceptCardData,
  ReferenceIteration,
  VisualStep,
  WhiteboardData,
  WhiteboardStep,
} from "@/lib/types";

export interface SubjectWhiteboardVisualizerProps {
  activeTopic: ConceptCardData;
  whiteboardData: WhiteboardData;
  step: WhiteboardStep;
  stepIndex: number;
  isAiGeneratedBoard: boolean;
  selectedTileIndex: number | null;
  onSelectTileIndex: (index: number | null) => void;
}

function parseFlowSegments(visualBox: string): string[] {
  const lines = visualBox
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 1 && /==>|\=\>|->|⟶/.test(lines[0])) {
    return lines[0]
      .split(/\s*(?:==>|=>|->|⟶)\s*/)
      .map((part) => part.trim())
      .filter(Boolean);
  }
  return [];
}

function renderParsedFlowOrBox(
  visualBox: string,
  subjectLabel: string
) {
  const flowParts = parseFlowSegments(visualBox);

  if (flowParts.length >= 2 && flowParts.length <= 5) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-2.5 py-3">
        {flowParts.map((part, idx) => {
          const isFinal = idx === flowParts.length - 1;
          return (
            <div key={idx} className="flex items-center gap-2.5">
              <div
                className={`rounded-2xl border-2 px-4 py-3 text-center font-mono text-xs font-bold shadow-2xs sm:text-[13px] ${
                  isFinal
                    ? "border-[#247A57] bg-[#E8F5EF] text-[#133A2C]"
                    : "border-[#D7E8E0] bg-white text-[#14241E]"
                }`}
              >
                <span className="mb-1 block text-[10px] font-extrabold tracking-wider text-[#247A57] uppercase">
                  {idx === 0
                    ? `${subjectLabel} Input`
                    : isFinal
                      ? "Outcome"
                      : `Step ${idx + 1}`}
                </span>
                {part}
              </div>
              {!isFinal && (
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#133A2C] font-mono text-xs font-bold text-white"
                >
                  →
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="my-2 rounded-2xl border-2 border-[#D7E8E0] bg-white px-4 py-4 shadow-2xs">
      <div className="mb-2 flex items-center justify-between text-[10px] font-extrabold tracking-wider text-[#247A57] uppercase">
        <span>{subjectLabel} Visual Diagram</span>
        <span>Step {visualBox.includes("=") ? "Trace" : "Board"}</span>
      </div>
      <pre className="overflow-x-auto font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#14241E] sm:text-[13px]">
        {visualBox}
      </pre>
    </div>
  );
}

function ArrayPointerCanvas({
  array,
  target,
  iteration,
  selectedTileIndex,
  onSelectTileIndex,
}: {
  array: readonly number[];
  target?: number;
  iteration: ReferenceIteration | null;
  selectedTileIndex: number | null;
  onSelectTileIndex: (index: number | null) => void;
}) {
  return (
    <div className="space-y-3">
      {/* Top Legend Strip matching editorial graph-paper header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-bold text-[#14241E]">
          {target !== undefined ? `target = ${target}` : `length = ${array.length}`}
        </span>
        {iteration && (
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs font-bold text-[#14241E]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#133A2C]" />
              low = {iteration.low}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#247A57]">
              <span className="h-2 w-2 rounded-full bg-[#247A57]" />
              mid = {iteration.mid}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#1E5641]" />
              high = {iteration.high}
            </span>
          </div>
        )}
      </div>

      {/* Horizontal Array Tiles */}
      <div className="overflow-x-auto touch-pan-x pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="grid min-w-[500px] grid-cols-9 gap-2 sm:min-w-0">
          {array.map((value, index) => {
            const isLow = iteration !== null && index === iteration.low;
            const isMid = iteration !== null && index === iteration.mid;
            const isHigh = iteration !== null && index === iteration.high;
            const isEliminated =
              iteration !== null &&
              (index < iteration.low || index > iteration.high);
            const isSelected = selectedTileIndex === index;

            return (
              <button
                key={index}
                type="button"
                onClick={() =>
                  onSelectTileIndex(isSelected ? null : index)
                }
                aria-label={`Index ${index}, value ${value}`}
                className={`group flex cursor-pointer flex-col items-center rounded-xl py-1 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#247A57] ${
                  isEliminated ? "opacity-40" : "opacity-100"
                }`}
              >
                {/* Floating Pointer Pill Row */}
                <div className="mb-1.5 flex min-h-5 flex-wrap items-center justify-center gap-0.5">
                  {isLow && (
                    <span className="rounded-full bg-[#133A2C] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                      low
                    </span>
                  )}
                  {isMid && (
                    <span className="rounded-full bg-[#247A57] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                      mid
                    </span>
                  )}
                  {isHigh && (
                    <span className="rounded-full bg-[#1E5641] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                      high
                    </span>
                  )}
                </div>

                {/* Tile Box */}
                <div
                  className={`flex h-11 w-full items-center justify-center rounded-xl border-2 font-mono text-sm font-extrabold shadow-2xs transition-all ${
                    isMid
                      ? "border-[#247A57] bg-[#D8EFE3] text-[#133A2C] ring-2 ring-[#247A57]/25"
                      : isSelected
                        ? "border-[#133A2C] bg-[#EDF6F2] text-[#133A2C]"
                        : isLow || isHigh
                          ? "border-[#1E5641]/60 bg-white text-[#14241E]"
                          : "border-[#D7E8E0] bg-white text-[#14241E] group-hover:border-[#247A57]"
                  }`}
                >
                  {value}
                </div>

                {/* Index Label Beneath Tile */}
                <span className="mt-1 font-mono text-[11px] font-bold text-[#4B6158]">
                  {index}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedTileIndex !== null && array[selectedTileIndex] !== undefined && (
        <div className="flex items-center justify-between rounded-xl border border-[#D7E8E0] bg-white px-3 py-1.5 text-xs text-[#14241E]">
          <span>
            Tile{" "}
            <code className="font-mono font-bold text-[#247A57]">
              index = {selectedTileIndex}
            </code>{" "}
            →{" "}
            <code className="font-mono font-bold text-[#133A2C]">
              nums[{selectedTileIndex}] = {array[selectedTileIndex]}
            </code>
          </span>
          <button
            type="button"
            onClick={() => onSelectTileIndex(null)}
            className="cursor-pointer text-[11px] font-bold text-[#4B6158] hover:text-[#133A2C]"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}

function StackCodeCanvas({
  visualStep,
  stepIndex,
}: {
  visualStep: VisualStep;
  stepIndex: number;
}) {
  const stackFrames =
    stepIndex === 0
      ? ["{", "[", "("]
      : stepIndex === 1
        ? ["empty"]
        : ["(", "["];
  const isMismatch = stepIndex >= 2;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-bold text-[#14241E]">
          {stepIndex >= 2 ? 'input = "([)]"' : 'input = "{[()]}"'}
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
            isMismatch
              ? "bg-amber-100 text-amber-900"
              : "bg-[#E8F5EF] text-[#133A2C]"
          }`}
        >
          {visualStep.highlights.stageOrDate ?? `Stage ${stepIndex + 1}`}
        </span>
      </div>

      {/* Graphical LIFO Stack Blocks */}
      <div className="flex flex-wrap items-center justify-center gap-3 py-2">
        <div className="flex items-center gap-2 rounded-2xl border-2 border-[#D7E8E0] bg-white px-4 py-3 shadow-2xs">
          <span className="mr-1 font-mono text-[11px] font-bold text-[#4B6158] uppercase">
            Stack:
          </span>
          {stackFrames[0] === "empty" ? (
            <span className="rounded-xl border border-dashed border-[#247A57] bg-[#E8F5EF] px-3 py-1.5 font-mono text-xs font-extrabold text-[#133A2C]">
              [ empty → valid ]
            </span>
          ) : (
            stackFrames.map((token, idx) => {
              const isTop = idx === stackFrames.length - 1;
              return (
                <div key={idx} className="flex flex-col items-center">
                  <span
                    className={`mb-1 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${
                      isTop
                        ? isMismatch
                          ? "bg-amber-600 text-white"
                          : "bg-[#247A57] text-white"
                        : "opacity-0"
                    }`}
                  >
                    top
                  </span>
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border-2 font-mono text-sm font-extrabold ${
                      isTop
                        ? isMismatch
                          ? "border-amber-500 bg-amber-50 text-amber-950"
                          : "border-[#247A57] bg-[#D8EFE3] text-[#133A2C]"
                        : "border-[#D7E8E0] bg-[#F3F9F6] text-[#14241E]"
                    }`}
                  >
                    {token}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <span
          aria-hidden="true"
          className="font-mono text-sm font-extrabold text-[#247A57]"
        >
          →
        </span>

        <div
          className={`rounded-2xl border-2 px-4 py-3 font-mono text-xs font-bold ${
            isMismatch
              ? "border-amber-400 bg-amber-50 text-amber-950"
              : "border-[#247A57] bg-[#E8F5EF] text-[#133A2C]"
          }`}
        >
          {visualStep.highlights.relation ?? visualStep.highlights.nodeLabel}
        </div>
      </div>
    </div>
  );
}

function MathEquationCanvas({
  visualStep,
  topicId,
  stepIndex,
}: {
  visualStep: VisualStep;
  topicId: string;
  stepIndex: number;
}) {
  const isQuadratic = topicId === "math-quadratic-factoring";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-bold text-[#14241E]">
          {isQuadratic ? "2x^2 - 7x + 3 = 0" : visualStep.title}
        </span>
        {visualStep.highlights.rule && (
          <span className="rounded-full border border-[#C5E3D4] bg-[#E8F5EF] px-3 py-0.5 text-[11px] font-bold text-[#133A2C]">
            Rule: {visualStep.highlights.rule}
          </span>
        )}
      </div>

      {/* Equation Before -> After Nodes */}
      <div className="grid grid-cols-1 items-center gap-2.5 sm:grid-cols-[1fr_auto_1fr]">
        <div className="rounded-2xl border-2 border-[#D7E8E0] bg-white px-4 py-3 text-center shadow-2xs">
          <span className="block text-[10px] font-extrabold tracking-wider text-[#4B6158] uppercase">
            Before
          </span>
          <p className="mt-1 font-mono text-xs font-bold text-[#14241E] sm:text-sm">
            {visualStep.highlights.before ?? "Expression"}
          </p>
        </div>

        <div className="flex justify-center">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#133A2C] font-mono text-sm font-bold text-white">
            →
          </span>
        </div>

        <div className="rounded-2xl border-2 border-[#247A57] bg-[#E8F5EF] px-4 py-3 text-center shadow-2xs">
          <span className="block text-[10px] font-extrabold tracking-wider text-[#247A57] uppercase">
            Transformed
          </span>
          <p className="mt-1 font-mono text-xs font-extrabold text-[#133A2C] sm:text-sm">
            {visualStep.highlights.after ?? "Result"}
          </p>
        </div>
      </div>

      {/* Quadratic Number-Line & Parabola Sketch for Quadratic Preset */}
      {isQuadratic && (
        <div className="rounded-2xl border border-[#D7E8E0] bg-white px-4 py-2.5">
          <svg
            viewBox="0 0 360 74"
            className="h-16 w-full"
            role="img"
            aria-label="Parabola crossing x-axis at x = 0.5 and x = 3"
          >
            <line
              x1="20"
              y1="40"
              x2="340"
              y2="40"
              stroke="#B7D2C5"
              strokeWidth="1.5"
            />
            <path
              d="M 85 10 Q 175 84 265 10"
              fill="none"
              stroke="#247A57"
              strokeWidth="2.5"
            />
            <circle
              cx="116"
              cy="40"
              r={stepIndex >= 2 ? 5.5 : 4}
              fill={stepIndex >= 2 ? "#133A2C" : "#247A57"}
            />
            <circle
              cx="234"
              cy="40"
              r={stepIndex >= 2 ? 5.5 : 4}
              fill={stepIndex >= 2 ? "#133A2C" : "#247A57"}
            />
            <text
              x="116"
              y="58"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#133A2C"
            >
              x = 1/2
            </text>
            <text
              x="234"
              y="58"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#133A2C"
            >
              x = 3
            </text>
            <text
              x="305"
              y="22"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#247A57"
            >
              D = 25 &gt; 0
            </text>
          </svg>
        </div>
      )}
    </div>
  );
}

function PhysicsForceCanvas({
  visualStep,
  topicId,
  stepIndex,
}: {
  visualStep: VisualStep;
  topicId: string;
  stepIndex: number;
}) {
  const isNewtonsBox = topicId === "physics-newtons-second-law";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-bold text-[#14241E]">
          {isNewtonsBox ? "m = 5 kg  |  F_push = 30 N  |  F_fric = 10 N" : visualStep.title}
        </span>
        {visualStep.highlights.rule && (
          <span className="rounded-full border border-[#C5E3D4] bg-[#E8F5EF] px-3 py-0.5 text-[11px] font-bold text-[#133A2C]">
            {visualStep.highlights.rule}
          </span>
        )}
      </div>

      {/* Free-Body Force Diagram SVG */}
      {isNewtonsBox && (
        <div className="rounded-2xl border border-[#D7E8E0] bg-white px-3 py-2.5">
          <svg
            viewBox="0 0 420 96"
            className="h-24 w-full"
            role="img"
            aria-label="Free-body diagram showing 5 kg box with 10 N friction left and 30 N push right"
          >
            {/* Ground */}
            <line
              x1="28"
              y1="76"
              x2="392"
              y2="76"
              stroke="#8EB3A3"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            {/* Box */}
            <rect
              x="168"
              y="26"
              width="84"
              height="48"
              rx="10"
              fill="#E8F5EF"
              stroke="#133A2C"
              strokeWidth="2.5"
            />
            <text
              x="210"
              y="55"
              textAnchor="middle"
              fontSize="13"
              fontWeight="800"
              fill="#133A2C"
            >
              5 kg
            </text>

            {/* Opposing Friction Arrow Left */}
            <line
              x1="164"
              y1="50"
              x2="78"
              y2="50"
              stroke="#D97706"
              strokeWidth="3"
            />
            <polygon points="72,50 84,43 84,57" fill="#D97706" />
            <text
              x="118"
              y="38"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="700"
              fill="#92400E"
            >
              10 N friction
            </text>

            {/* Applied Force Arrow Right */}
            <line
              x1="256"
              y1="50"
              x2="352"
              y2="50"
              stroke="#247A57"
              strokeWidth="3.5"
            />
            <polygon points="360,50 346,43 346,57" fill="#247A57" />
            <text
              x="306"
              y="38"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="800"
              fill="#133A2C"
            >
              30 N push
            </text>

            {/* Kinematics highlight on step 2/3 */}
            <text
              x="210"
              y="91"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#247A57"
            >
              {stepIndex === 0
                ? "Net Force: F_net = 30 N - 10 N = 20 N ->"
                : stepIndex === 1
                  ? "Acceleration: a = 20 N / 5 kg = 4 m/s^2 ->"
                  : "Speed at t = 4 s: v = 0 + 4 * 4 = 16 m/s"}
            </text>
          </svg>
        </div>
      )}

      {/* Formula Transformation Strip */}
      <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
        <div className="rounded-xl border border-[#D7E8E0] bg-white px-3.5 py-2.5 text-center font-mono text-xs font-bold text-[#14241E]">
          {visualStep.highlights.before ?? "Law / Formula"}
        </div>
        <span
          aria-hidden="true"
          className="text-center font-mono text-sm font-extrabold text-[#247A57]"
        >
          →
        </span>
        <div className="rounded-xl border-2 border-[#247A57] bg-[#E8F5EF] px-3.5 py-2.5 text-center font-mono text-xs font-extrabold text-[#133A2C]">
          {visualStep.highlights.after ?? "Result"}
        </div>
      </div>
    </div>
  );
}

function ChemistryReactionCanvas({
  visualStep,
}: {
  visualStep: VisualStep;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-bold text-[#14241E]">
          Reaction: 2 H2(g) + O2(g) -&gt; 2 H2O(l)
        </span>
        {visualStep.highlights.conditions && (
          <span className="rounded-full border border-[#C5E3D4] bg-[#E8F5EF] px-3 py-0.5 text-[11px] font-bold text-[#133A2C]">
            {visualStep.highlights.conditions}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 items-center gap-2.5 sm:grid-cols-[1fr_auto_1fr]">
        <div className="rounded-2xl border-2 border-[#D7E8E0] bg-white px-4 py-3 text-center shadow-2xs">
          <span className="block text-[10px] font-extrabold tracking-wider text-[#4B6158] uppercase">
            Reactants Chamber
          </span>
          <p className="mt-1 font-mono text-xs font-bold text-[#14241E] sm:text-sm">
            {visualStep.highlights.reactants ?? "Reactants"}
          </p>
        </div>

        <div className="flex flex-col items-center justify-center">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#133A2C] font-mono text-sm font-bold text-white">
            →
          </span>
          <span className="mt-1 text-[10px] font-bold text-[#247A57]">
            2:1 Ratio
          </span>
        </div>

        <div className="rounded-2xl border-2 border-[#247A57] bg-[#E8F5EF] px-4 py-3 text-center shadow-2xs">
          <span className="block text-[10px] font-extrabold tracking-wider text-[#247A57] uppercase">
            Products / Yield
          </span>
          <p className="mt-1 font-mono text-xs font-extrabold text-[#133A2C] sm:text-sm">
            {visualStep.highlights.products ?? "Products"}
          </p>
        </div>
      </div>
    </div>
  );
}

function ConceptStagesCanvas({
  activeTopic,
  stepIndex,
}: {
  activeTopic: ConceptCardData;
  stepIndex: number;
}) {
  const allSteps = activeTopic.visualSteps ?? [];
  const isGeography = activeTopic.subject === "Geography";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-bold text-[#14241E]">
          {activeTopic.subject} · Interactive Concept Diagram
        </span>
        <span className="rounded-full bg-[#E8F5EF] px-2.5 py-0.5 text-[11px] font-bold text-[#247A57]">
          Stage {stepIndex + 1} Highlighted
        </span>
      </div>

      {/* Special SVG Mountain Cross-Section Diagram for Geography */}
      {isGeography && (
        <div className="rounded-2xl border border-[#D7E8E0] bg-white px-3 py-2">
          <svg
            viewBox="0 0 420 105"
            className="h-24 w-full"
            role="img"
            aria-label="Orographic lift windward rain and leeward rain shadow mountain cross-section"
          >
            {/* Ocean */}
            <rect x="8" y="82" width="76" height="16" rx="4" fill="#CBE0F4" />
            <text
              x="46"
              y="93"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="#1E3A8A"
            >
              Ocean Air
            </text>

            {/* Mountain Profile */}
            <polygon
              points="84,96 205,22 336,96"
              fill={stepIndex === 1 ? "#D8EFE3" : "#EDF6F2"}
              stroke="#133A2C"
              strokeWidth="2"
            />

            {/* Windward Cloud + Raindrops */}
            <ellipse
              cx="148"
              cy="28"
              rx="28"
              ry="12"
              fill={stepIndex <= 1 ? "#247A57" : "#9AB8AA"}
            />
            <text
              x="148"
              y="31"
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="700"
              fill="#FFFFFF"
            >
              Dew Point
            </text>
            <line x1="138" y1="42" x2="133" y2="54" stroke="#247A57" strokeWidth="1.8" />
            <line x1="150" y1="42" x2="145" y2="54" stroke="#247A57" strokeWidth="1.8" />
            <line x1="162" y1="42" x2="157" y2="54" stroke="#247A57" strokeWidth="1.8" />

            {/* Windward Ascending Arrow */}
            <line
              x1="62"
              y1="74"
              x2="138"
              y2="46"
              stroke={stepIndex === 0 ? "#133A2C" : "#247A57"}
              strokeWidth={stepIndex === 0 ? "3" : "2"}
            />
            <text
              x="74"
              y="54"
              fontSize="8.5"
              fontWeight="700"
              fill="#133A2C"
            >
              Rises &amp; Cools
            </text>

            {/* Leeward Descending Warm Dry Arrow */}
            <line
              x1="226"
              y1="26"
              x2="338"
              y2="78"
              stroke={stepIndex === 2 ? "#D97706" : "#92400E"}
              strokeWidth={stepIndex === 2 ? "3" : "2"}
            />
            <polygon points="344,81 333,80 338,71" fill="#D97706" />
            <rect
              x="312"
              y="82"
              width="98"
              height="16"
              rx="4"
              fill="#FDF6E9"
              stroke="#EFE0BE"
            />
            <text
              x="361"
              y="93"
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="700"
              fill="#92400E"
            >
              Rain Shadow
            </text>
          </svg>
        </div>
      )}

      {/* Multi-Stage Pathway Nodes */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {allSteps.map((vs, idx) => {
          const isCurrent = idx === stepIndex;
          return (
            <div
              key={vs.stepNumber}
              className={`rounded-2xl border-2 p-3 transition-all ${
                isCurrent
                  ? "border-[#247A57] bg-[#E8F5EF] shadow-2xs"
                  : "border-[#D7E8E0] bg-white opacity-80"
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold ${
                    isCurrent
                      ? "bg-[#133A2C] text-white"
                      : "bg-[#EDF6F2] text-[#4B6158]"
                  }`}
                >
                  {vs.stepNumber}
                </span>
                {vs.highlights.stageOrDate && (
                  <span className="truncate rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#247A57]">
                    {vs.highlights.stageOrDate}
                  </span>
                )}
              </div>
              <p className="mt-2 font-mono text-xs font-extrabold text-[#14241E]">
                {vs.highlights.nodeLabel ?? vs.title}
              </p>
              {vs.highlights.relation && (
                <p className="mt-1 text-[11px] font-medium text-[#4B6158]">
                  {vs.highlights.relation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SubjectWhiteboardVisualizer({
  activeTopic,
  whiteboardData,
  step,
  stepIndex,
  isAiGeneratedBoard,
  selectedTileIndex,
  onSelectTileIndex,
}: SubjectWhiteboardVisualizerProps) {
  const matchedVisualStep = !isAiGeneratedBoard
    ? activeTopic.visualSteps?.[stepIndex] ?? null
    : null;

  const subject = activeTopic.subject ?? whiteboardData.subject ?? "Custom Notes";

  function renderMainVisual() {
    if (matchedVisualStep) {
      const { highlights } = matchedVisualStep;

      if (
        highlights.kind === "array_pointers" &&
        activeTopic.array &&
        activeTopic.array.length > 0
      ) {
        const iteration: ReferenceIteration | null =
          activeTopic.referenceIterations?.[stepIndex] ??
          (highlights.low !== undefined &&
          highlights.mid !== undefined &&
          highlights.high !== undefined
            ? {
                iteration: (matchedVisualStep.stepNumber as 1 | 2 | 3) || 1,
                low: highlights.low,
                high: highlights.high,
                mid: highlights.mid,
                value: Number(
                  highlights.inspectedValue ??
                    activeTopic.array[highlights.mid] ??
                    0
                ),
                decision: matchedVisualStep.description,
              }
            : null);

        return (
          <ArrayPointerCanvas
            array={activeTopic.array}
            target={activeTopic.target}
            iteration={iteration}
            selectedTileIndex={selectedTileIndex}
            onSelectTileIndex={onSelectTileIndex}
          />
        );
      }

      if (activeTopic.id === "coding-balanced-brackets") {
        return (
          <StackCodeCanvas visualStep={matchedVisualStep} stepIndex={stepIndex} />
        );
      }

      if (highlights.kind === "equation" && subject === "Physics") {
        return (
          <PhysicsForceCanvas
            visualStep={matchedVisualStep}
            topicId={activeTopic.id}
            stepIndex={stepIndex}
          />
        );
      }

      if (highlights.kind === "equation") {
        return (
          <MathEquationCanvas
            visualStep={matchedVisualStep}
            topicId={activeTopic.id}
            stepIndex={stepIndex}
          />
        );
      }

      if (highlights.kind === "reaction") {
        return <ChemistryReactionCanvas visualStep={matchedVisualStep} />;
      }

      if (
        highlights.kind === "concept_node" &&
        activeTopic.visualSteps &&
        activeTopic.visualSteps.length > 0
      ) {
        return (
          <ConceptStagesCanvas
            activeTopic={activeTopic}
            stepIndex={stepIndex}
          />
        );
      }
    }

    return renderParsedFlowOrBox(step.visualBox, subject);
  }

  return (
    <div className="sf-graph-grid animate-message-in rounded-2xl border border-[#D7E8E0] p-4 sm:p-5">
      {renderMainVisual()}

      {/* Clean White Info Explanation Callout inside the Graph Canvas */}
      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#D7E8E0] bg-white/95 px-4 py-3 shadow-2xs">
        <span
          aria-hidden="true"
          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#247A57]/40 bg-[#EDF6F2] text-[11px] font-extrabold text-[#247A57]"
        >
          i
        </span>
        <div className="min-w-0 text-xs leading-relaxed text-[#4B6158] sm:text-[13px]">
          <span className="font-bold text-[#14241E]">{step.heading}: </span>
          {step.explanation}
        </div>
      </div>
    </div>
  );
}
