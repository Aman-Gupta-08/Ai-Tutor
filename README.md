# StudyForge AI — Interactive Whiteboard & 3-Hint Socratic Tutor

**StudyForge AI** is a study platform built around a **Teach, Don't Tell** philosophy across **7+ Core Subjects** (`DSA & Coding`, `Mathematics`, `Physics`, `Chemistry`, `Biology`, `History`, `Geography`) and **Custom Topic + Notes**. Learners step through interactive graph-paper Whiteboard visuals, test their own answers with a 3-Hint Auto-Reveal Socratic Coach, generate quiz and related pattern questions, and keep progress synced across `localStorage` and Supabase.

---

## Core Architecture & Features

- **Editorial Landing & Zero-Friction Onboarding (`src/app/page.tsx`, `src/app/login/page.tsx`):**
  - Centered StudyFetch-inspired editorial landing page with live Binary Search step preview, interactive 5-tab feature showcase, research metrics, FAQ accordion, and split-screen onboarding with instant Guest Sandbox access.
- **Interactive Multi-Subject Whiteboard (`src/components/WhiteboardPane.tsx`, `src/components/SubjectWhiteboardVisualizer.tsx`):**
  - Graph-paper Whiteboard canvas (`sf-graph-grid`) with graphical array pointer traces, LIFO stack frames, quadratic equation/parabola plots, free-body force diagrams, stoichiometry reaction chambers, cellular/era stage maps, and mountain rain-shadow cross-sections.
- **Socratic 3-Hint Auto-Reveal & Topic-Focus Guardrail (`src/components/StudyCoachPane.tsx`, `src/lib/stateMachine.ts`):**
  - Supports **Explain Me**, **Quiz Me**, **Similar Question**, and **Hint (`0/3` → `3/3`)** flows.
  - Progressive hints guide reasoning before Hint 3 automatically reveals the complete worked breakdown onto the Whiteboard.
  - Strict study-only focus guardrails redirect off-topic/jailbreak prompts without consuming any hints.
- **GroqCloud Server AI Integration (`src/lib/apiHelpers.ts`, `src/app/api/*`):**
  - Uses GroqCloud (`openai/gpt-oss-120b` default, overridable via `GROQ_MODEL`) strictly on the server via `/api/tutor`, `/api/topic-tools`, `/api/generate-card`, `/api/generate-topic`, and `/api/groq/validate`.
- **Hybrid `localStorage` + Supabase Sync (`src/hooks/useHybridStudySync.ts`, `src/lib/supabaseAdmin.ts`, `src/app/api/sync-study/route.ts`):**
  - Writes active topics, pasted notes, Whiteboard steps, and hint counts to hydration-safe `localStorage` immediately for instant UI responsiveness.
  - Syncs unsynced changes automatically to PostgreSQL (`public.user_study_data`) when clicking **Log Out** (`logoutAndSync()`) or when switching/closing tabs (`visibilitychange` / `pagehide` using `keepalive: true` and `navigator.sendBeacon`).

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4
- **AI Inference:** GroqCloud Chat Completions API (`openai/gpt-oss-120b` JSON object mode)
- **Database & ORM:** PostgreSQL via `@supabase/server` + `@supabase/supabase-js` (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_JWKS_URL`) and Prisma ORM (`prisma` + `@prisma/client`, [`prisma/schema.prisma`](./prisma/schema.prisma))
- **Testing:** Node.js built-in test runner (`node --test`)

---

## Supabase Database & GitHub Integration Setup

PostgreSQL schema migrations are version-controlled under [`supabase/migrations/`](./supabase/migrations/):

- [`supabase/migrations/20261207000000_create_user_study_data.sql`](./supabase/migrations/20261207000000_create_user_study_data.sql) creates `public.user_study_data` (`user_id`, `email`, `custom_topics`, `active_session`, `updated_at`) and enables Row Level Security (RLS).

### Automatic Schema Migrations via Supabase GitHub Integration

1. Open your project in the **Supabase Dashboard**.
2. Go to **Project Settings -> Integrations -> GitHub**.
3. Connect this GitHub repository and select **`main`** as the production branch.
4. Ensure automatic branching/deployment is enabled—whenever new files in `supabase/migrations/*.sql` are pushed to `main`, Supabase automatically runs and applies the pending SQL migrations to your database.
5. Copy your project's **Project URL** (`SUPABASE_URL`), **Publishable Key** (`SUPABASE_PUBLISHABLE_KEY`), **JWKS URL** (`SUPABASE_JWKS_URL`), and unmasked server **Secret Key** (`SUPABASE_SECRET_KEY`, never expose with `NEXT_PUBLIC_`) into `.env.local` and your Vercel Environment Variables.

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` from `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   Configure:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   GROQ_MODEL=openai/gpt-oss-120b

   # Optional: enable Supabase cloud persistence alongside localStorage
   SUPABASE_URL=https://your-project-ref.supabase.co
   SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_publishable_key_here
   SUPABASE_SECRET_KEY=sb_secret_your_unmasked_secret_key_here
   SUPABASE_JWKS_URL=https://your-project-ref.supabase.co/auth/v1/.well-known/jwks.json

   # Optional: Direct Postgres / Prisma ORM connection via Supabase poolers
   DATABASE_URL="postgresql://postgres.your-project-ref:[YOUR-PASSWORD]@aws-0-ap-northeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
   DIRECT_URL="postgresql://postgres.your-project-ref:[YOUR-PASSWORD]@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres"
   ```
3. Generate the Prisma Client (and push [`prisma/schema.prisma`](./prisma/schema.prisma) once your database password is set):
   ```bash
   npx prisma generate
   npx prisma db push
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. Verify linting, types, unit tests, and production build:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
