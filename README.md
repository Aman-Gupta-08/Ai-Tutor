# The AI Learning Companion — Teach, Don't Tell

A Socratic AI tutor for tracing **Binary Search** on a sorted array (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`). Instead of dumping answers, the tutor diagnoses reasoning against a closed-world Concept Card and enforces strict pedagogical guardrails in application code.

---

## Project Description (<=150 words)

The AI Learning Companion is a Socratic AI tutor built on a **Teach, Don't Tell** philosophy for tracing Binary Search (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`). A persistent left-pane Concept Card displays the array with zero-based indices, midpoint formula (`mid = Math.floor((low + high) / 2)`), learning notes, and five required checkpoints. In the right workspace, learners explain their reasoning across a deterministic three-turn loop. Server-side application code—not prompts alone—enforces turn caps, at most one Turn-1 neutral clarification, up to two progressive hints, prompt-injection and off-topic redirects, and explicit "Show Solution" triggers. Powered by Gemini Structured JSON Output (`@google/genai`), the tutor concludes every run with an evidence-based understanding label (`Demonstrated Understanding`, `Developing`, or `Getting Started`), one concrete next step, and a clean "Start New Run" reset.

---

## Purpose & Key Features

- **Persistent Concept Card (`src/components/ConceptCardPane.tsx`):** Keeps the sorted array (with zero-based index labels), target `31`, midpoint formula, complexity notes (`O(log n)` time, `O(1)` space), and 5 explanation checkpoints visible at all times.
- **Strict 3-Turn Pedagogical State Machine (`src/lib/stateMachine.ts`):**
  - Maximum 3 turns per run (`turnCount` increments on every submission, including empty, off-topic, and injection attempts).
  - At most 1 neutral clarifying question allowed on Turn 1 only (when used, caps total hints for that run at 1 instead of 2).
  - Up to 2 progressive hints (`Hint 1` -> `Hint 2`) for incorrect or partial attempts.
  - Immediate solution reveal on explicit **"Show Solution"** button click or plain-text request, assigning `Getting Started`.
  - Automatic worked solution reveal after Turn 3 if still unsolved, assigning `Getting Started`.
- **Prompt-Injection & Off-Topic Guardrails:** Rejects jailbreaks disguised as solution requests, isolates untrusted input inside `<learner_input>...</learner_input>`, redirects off-topic/empty/injection turns without incrementing `hintCount`, and never leaks system prompts or `GEMINI_API_KEY`.
- **Evidence-Based Summary & Clean Reset (`src/components/SummaryCard.tsx`):** Displays `Demonstrated Understanding`, `Developing`, or `Getting Started`, an evidence-based explanation (never arbitrary percentages), the 3-iteration reference table when revealed, one next-step recommendation, and a **"Start New Run"** reset button.

## Tech Stack

- **Framework:** Next.js (App Router), React, TypeScript
- **Styling:** Tailwind CSS v4
- **AI SDK:** `@google/genai` (Structured JSON Output via `responseMimeType: "application/json"` and `responseSchema`, defaulting to `gemini-2.5-flash` with `GEMINI_MODEL` override)
- **Testing:** Node.js built-in test runner (`node --test`)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` from `.env.example` and add your Gemini API key (keep it strictly server-side; never use `NEXT_PUBLIC_`):
   ```bash
   cp .env.example .env.local
   ```
   Set:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   # Optional: override default gemini-2.5-flash
   GEMINI_MODEL=gemini-2.5-flash
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. Run verification checks:
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

## AI & Prompt Architecture

- **Closed-World Grounding:** `src/app/api/tutor/route.ts` embeds the locked constants from `src/lib/conceptCard.ts` (`BINARY_SEARCH_ARRAY`, `BINARY_SEARCH_TARGET`, `REQUIRED_CHECKPOINTS`, and `REFERENCE_ITERATIONS` with `mid` sequence `4, 6, 5`, final index `5`, `3` middle elements inspected) directly into `systemInstruction`.
- **Structured Output Schema:** Gemini returns a JSON object conforming to `GeminiTutorResponse` (`evaluation`, `suggested_action`, `missing_checkpoints`, `tutor_reply`, `summary_explanation`, `next_step_recommendation`).
- **Deterministic Enforcement:** Before calling Gemini, `/api/tutor` validates `RunState`, rejects completed/Turn-3 runs with `400 RUN_ALREADY_COMPLETED`, and bypasses the LLM for explicit Show Solution requests, empty messages, and deterministic prompt injections. All LLM outputs are passed through `advanceRunState(...)` so application code—never the LLM—controls `turnCount`, `hintCount`, `clarificationUsed`, `isCompleted`, and `summary.label`.

## State-Machine Flow

1. **Turn 1:**
   - `correct` -> `isCompleted = true`, `Demonstrated Understanding`.
   - `partial` / `incorrect` with `clarify` -> `clarificationUsed = true`, `hintCount = 0`, max hints capped at `1`.
   - `partial` / `incorrect` -> `Hint 1` (`hintCount = 1`).
   - `empty` / `off_topic` / `injection` -> `Redirect` (`hintCount` unchanged).
2. **Turn 2:**
   - `correct` -> `Demonstrated Understanding` (if `hintCount === 0`) or `Developing` (if `hintCount >= 1`).
   - `partial` / `incorrect` -> next progressive hint up to `maxHints` (`1` if clarified, else `2`).
   - `empty` / `off_topic` / `injection` -> `Redirect` (`hintCount` unchanged).
3. **Turn 3 (Final Turn):**
   - `correct` -> `Demonstrated Understanding` (if `hintCount === 0`) or `Developing` (if `hintCount >= 1`).
   - Anything else -> forces `isCompleted = true`, reveals the 3-iteration worked reference solution, and assigns `Getting Started`.

## Known Limitations

- Scoped exclusively to the single Binary Search tracing exercise (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`) with stateless in-memory client session state (no accounts, database, or persistence across page reloads).
- Live AI evaluation requires a valid server-side `GEMINI_API_KEY`; without it (or under free-tier quota limits), `/api/tutor` returns a labelled fallback alert while keeping shortcut flows (`Show Solution`, empty/injection redirects) operational.
- Interactive visual array animations and sandboxed code execution are out of scope for this MVP.
